import hashlib
import os
import secrets
from datetime import date, datetime, timedelta
from decimal import Decimal

import mysql.connector
from dotenv import load_dotenv
from flask import Flask, jsonify, request, session, send_from_directory
from werkzeug.security import check_password_hash, generate_password_hash

load_dotenv()
app = Flask(__name__)
app.config.update(
    SECRET_KEY=os.getenv("SECRET_KEY", "development-only-change-this-secret"),
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.getenv("SESSION_COOKIE_SECURE", "false").lower() == "true",
)

def db():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "pageturn_library"),
    )

def respond(data=None, status=200, message=None):
    body = {"success": status < 400}
    if message:
        body["message"] = message
    if data is not None:
        body["data"] = data
    return jsonify(body), status

def login_required(role=None):
    def decorator(fn):
        from functools import wraps
        @wraps(fn)
        def wrapped(*args, **kwargs):
            if not session.get("user_id"):
                return respond(status=401, message="Please log in.")
            if role and session.get("role") != role:
                return respond(status=403, message="You do not have permission.")
            return fn(*args, **kwargs)
        return wrapped
    return decorator

def get_student_id(cursor, user_id):
    cursor.execute("SELECT id FROM students WHERE user_id=%s", (user_id,))
    row = cursor.fetchone()
    return row["id"] if row else None

def notify(cursor, user_id, message):
    cursor.execute("INSERT INTO notifications(user_id,message) VALUES(%s,%s)", (user_id, message))


@app.get("/")
def home():
    return send_from_directory(".", "index.html")

@app.get("/<path:filename>")
def frontend_assets(filename):
    # Serve only the static assets needed by the front-end; never expose .env or source files.
    if filename not in {"style.css", "script.js", "favicon.ico"}:
        return respond(status=404, message="Not found.")
    return send_from_directory(".", filename)

@app.get("/api/health")
def health():
    return respond({"service": "PageTurn Library API", "status": "running"})

@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}
    name, email, password = (str(data.get(k, "")).strip() for k in ("name", "email", "password"))
    student_code = str(data.get("student_code", "")).strip()
    if not name or not email or len(password) < 8 or not student_code:
        return respond(status=400, message="Name, email, student ID and password (8+ characters) are required.")
    conn = db(); cur = conn.cursor(dictionary=True)
    try:
        cur.execute("INSERT INTO users(name,email,password_hash,role) VALUES(%s,%s,%s,'student')",
                    (name, email.lower(), generate_password_hash(password)))
        user_id = cur.lastrowid
        cur.execute("INSERT INTO students(user_id,student_code,phone,course) VALUES(%s,%s,%s,%s)",
                    (user_id, student_code, data.get("phone"), data.get("course")))
        conn.commit()
        return respond(status=201, message="Student registered. You can now log in.")
    except mysql.connector.IntegrityError:
        conn.rollback()
        return respond(status=409, message="Email or student ID is already registered.")
    finally:
        cur.close(); conn.close()

@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    email, password = str(data.get("email", "")).strip().lower(), str(data.get("password", ""))
    conn = db(); cur = conn.cursor(dictionary=True)
    cur.execute("SELECT id,name,email,password_hash,role,is_active FROM users WHERE email=%s", (email,))
    user = cur.fetchone(); cur.close(); conn.close()
    if not user or not user["is_active"] or not check_password_hash(user["password_hash"], password):
        return respond(status=401, message="Email or password is incorrect.")
    session.clear()
    session["user_id"] = user["id"]; session["role"] = user["role"]; session["name"] = user["name"]
    return respond({k: user[k] for k in ("id","name","email","role")}, message="Login successful.")

@app.post("/api/logout")
@login_required()
def logout():
    session.clear()
    return respond(message="You have been logged out.")

@app.get("/api/me")
@login_required()
def me():
    conn=db(); cur=conn.cursor(dictionary=True)
    cur.execute("SELECT id,name,email,role FROM users WHERE id=%s",(session["user_id"],))
    user=cur.fetchone()
    if user and user["role"]=="student":
        cur.execute("SELECT student_code,phone,course,joined_on FROM students WHERE user_id=%s",(session["user_id"],))
        user["profile"]=cur.fetchone()
    cur.close(); conn.close()
    return respond(user)

@app.put("/api/me")
@login_required("student")
def update_profile():
    data=request.get_json(silent=True) or {}
    conn=db(); cur=conn.cursor()
    cur.execute("UPDATE users SET name=%s WHERE id=%s",(str(data.get("name","")).strip(),session["user_id"]))
    cur.execute("UPDATE students SET phone=%s,course=%s WHERE user_id=%s",(data.get("phone"),data.get("course"),session["user_id"]))
    conn.commit(); cur.close(); conn.close()
    return respond(message="Profile updated.")

@app.post("/api/change-password")
@login_required()
def change_password():
    data=request.get_json(silent=True) or {}
    conn=db(); cur=conn.cursor(dictionary=True)
    cur.execute("SELECT password_hash FROM users WHERE id=%s",(session["user_id"],)); row=cur.fetchone()
    if not row or not check_password_hash(row["password_hash"],str(data.get("current_password",""))):
        cur.close(); conn.close(); return respond(status=400,message="Current password is incorrect.")
    new_password=str(data.get("new_password",""))
    if len(new_password)<8:
        cur.close(); conn.close(); return respond(status=400,message="New password must be at least 8 characters.")
    cur.execute("UPDATE users SET password_hash=%s WHERE id=%s",(generate_password_hash(new_password),session["user_id"]))
    conn.commit(); cur.close(); conn.close()
    return respond(message="Password changed.")

@app.post("/api/forgot-password")
def forgot_password():
    # Always return the same response to avoid revealing whether an email is registered.
    data=request.get_json(silent=True) or {}
    email=str(data.get("email","")).strip().lower()
    conn=db(); cur=conn.cursor(dictionary=True)
    cur.execute("SELECT id FROM users WHERE email=%s",(email,)); user=cur.fetchone()
    if user:
        raw=secrets.token_urlsafe(32); digest=hashlib.sha256(raw.encode()).hexdigest()
        cur.execute("INSERT INTO password_reset_tokens(user_id,token_hash,expires_at) VALUES(%s,%s,%s)",
                    (user["id"],digest,datetime.utcnow()+timedelta(minutes=30)))
        # Email delivery must be configured before production use; do not expose tokens in API responses.
        app.logger.info("Password reset requested. Configure a trusted email sender to deliver the one-time link.")
    conn.commit(); cur.close(); conn.close()
    return respond(message="If that email is registered, password reset instructions will be sent.")

@app.get("/api/books")
def list_books():
    q="%"+request.args.get("q","").strip()+"%"
    conn=db(); cur=conn.cursor(dictionary=True)
    cur.execute("""SELECT b.id,b.title,b.isbn,b.image_url,b.description,b.total_copies,
      a.name AS author,c.name AS category,
      b.total_copies-COALESCE(SUM(CASE WHEN l.status='issued' THEN 1 ELSE 0 END),0) AS available_copies
      FROM books b LEFT JOIN authors a ON a.id=b.author_id
      LEFT JOIN categories c ON c.id=b.category_id LEFT JOIN loans l ON l.book_id=b.id
      WHERE b.title LIKE %s OR a.name LIKE %s OR c.name LIKE %s OR b.isbn LIKE %s
      GROUP BY b.id,a.name,c.name ORDER BY b.title""",(q,q,q,q))
    rows=cur.fetchall(); cur.close(); conn.close()
    for row in rows: row["available_copies"]=int(row["available_copies"])
    return respond(rows)

@app.post("/api/books")
@login_required("admin")
def add_book():
    data=request.get_json(silent=True) or {}
    title=str(data.get("title","")).strip(); author=str(data.get("author","")).strip()
    category=str(data.get("category","")).strip(); copies=int(data.get("total_copies",1))
    if not title or copies<1: return respond(status=400,message="A title and at least one copy are required.")
    conn=db(); cur=conn.cursor()
    author_id=category_id=None
    if author:
        cur.execute("INSERT INTO authors(name) VALUES(%s) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)",(author,)); author_id=cur.lastrowid
    if category:
        cur.execute("INSERT INTO categories(name) VALUES(%s) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)",(category,)); category_id=cur.lastrowid
    try:
        cur.execute("INSERT INTO books(title,author_id,category_id,isbn,image_url,description,total_copies) VALUES(%s,%s,%s,%s,%s,%s,%s)",
                    (title,author_id,category_id,data.get("isbn"),data.get("image_url"),data.get("description"),copies))
        conn.commit(); book_id=cur.lastrowid
    except mysql.connector.IntegrityError:
        conn.rollback(); cur.close(); conn.close(); return respond(status=409,message="That ISBN is already in use.")
    cur.close(); conn.close()
    return respond({"id":book_id},201,"Book added.")

@app.put("/api/books/<int:book_id>")
@login_required("admin")
def update_book(book_id):
    data=request.get_json(silent=True) or {}
    conn=db(); cur=conn.cursor()
    cur.execute("UPDATE books SET title=%s,isbn=%s,image_url=%s,description=%s,total_copies=%s WHERE id=%s",
                (data.get("title"),data.get("isbn"),data.get("image_url"),data.get("description"),int(data.get("total_copies",1)),book_id))
    conn.commit(); changed=cur.rowcount; cur.close(); conn.close()
    return respond(message="Book updated." if changed else "No book was changed.",status=200 if changed else 404)

@app.delete("/api/books/<int:book_id>")
@login_required("admin")
def delete_book(book_id):
    conn=db(); cur=conn.cursor()
    cur.execute("SELECT COUNT(*) AS n FROM loans WHERE book_id=%s AND status='issued'",(book_id,))
    if cur.fetchone()["n"]:
        cur.close(); conn.close(); return respond(status=409,message="Return active loans before deleting this book.")
    cur.execute("DELETE FROM books WHERE id=%s",(book_id,)); conn.commit(); changed=cur.rowcount
    cur.close(); conn.close()
    return respond(message="Book deleted." if changed else "Book not found.",status=200 if changed else 404)

@app.post("/api/loans/issue")
@login_required("admin")
def issue_book():
    data=request.get_json(silent=True) or {}
    book_id=int(data.get("book_id",0)); student_id=int(data.get("student_id",0))
    conn=db(); cur=conn.cursor(dictionary=True)
    cur.execute("SELECT total_copies FROM books WHERE id=%s FOR UPDATE",(book_id,)); book=cur.fetchone()
    cur.execute("SELECT COUNT(*) AS n FROM loans WHERE book_id=%s AND status='issued'",(book_id,)); active=cur.fetchone()["n"]
    cur.execute("SELECT id,user_id FROM students WHERE id=%s",(student_id,)); student=cur.fetchone()
    if not book or not student or active>=book["total_copies"]:
        conn.rollback(); cur.close(); conn.close(); return respond(status=409,message="Book unavailable or student not found.")
    today=date.today(); due=today+timedelta(days=int(os.getenv("LIBRARY_LOAN_DAYS","14")))
    cur.execute("INSERT INTO loans(book_id,student_id,issued_by,issue_date,due_date) VALUES(%s,%s,%s,%s,%s)",
                (book_id,student_id,session["user_id"],today,due))
    notify(cur,student["user_id"],f"Book issued. Please return it by {due.isoformat()}.")
    conn.commit(); cur.close(); conn.close()
    return respond({"due_date":due.isoformat()},201,"Book issued.")

@app.post("/api/loans/<int:loan_id>/return")
@login_required("admin")
def return_book(loan_id):
    conn=db(); cur=conn.cursor(dictionary=True)
    cur.execute("SELECT l.*,s.user_id FROM loans l JOIN students s ON s.id=l.student_id WHERE l.id=%s AND l.status='issued' FOR UPDATE",(loan_id,))
    loan=cur.fetchone()
    if not loan:
        cur.close(); conn.close(); return respond(status=404,message="Active loan not found.")
    returned=date.today(); days=max(0,(returned-loan["due_date"]).days)
    fine=Decimal(days)*Decimal(os.getenv("LIBRARY_FINE_PER_DAY","5"))
    cur.execute("UPDATE loans SET returned_date=%s,status='returned' WHERE id=%s",(returned,loan_id))
    cur.execute("INSERT INTO fines(loan_id,amount,payment_status) VALUES(%s,%s,%s) ON DUPLICATE KEY UPDATE amount=VALUES(amount)",
                (loan_id,fine,"pending" if fine>0 else "paid"))
    notify(cur,loan["user_id"],f"Your book has been returned. Late fee: ₹{fine}.")
    conn.commit(); cur.close(); conn.close()
    return respond({"fine":str(fine),"late_days":days},message="Book returned.")

@app.get("/api/my/loans")
@login_required("student")
def my_loans():
    conn=db(); cur=conn.cursor(dictionary=True); student_id=get_student_id(cur,session["user_id"])
    if not student_id: cur.close(); conn.close(); return respond([])
    cur.execute("""SELECT l.id,b.title,l.issue_date,l.due_date,l.returned_date,l.status,
      COALESCE(f.amount,0) AS fine,COALESCE(f.payment_status,'paid') AS payment_status
      FROM loans l JOIN books b ON b.id=l.book_id LEFT JOIN fines f ON f.loan_id=l.id
      WHERE l.student_id=%s ORDER BY l.issue_date DESC""",(student_id,))
    rows=cur.fetchall(); cur.close(); conn.close()
    return respond(rows)

@app.post("/api/reservations")
@login_required("student")
def reserve_book():
    data=request.get_json(silent=True) or {}; conn=db(); cur=conn.cursor()
    student_id=get_student_id(cur,session["user_id"])
    if not student_id: cur.close(); conn.close(); return respond(status=400,message="Student profile missing.")
    cur.execute("INSERT INTO reservations(book_id,student_id) VALUES(%s,%s)",(int(data.get("book_id",0)),student_id))
    conn.commit(); cur.close(); conn.close()
    return respond(message="Book reservation submitted.",status=201)

@app.get("/api/notifications")
@login_required()
def notifications():
    conn=db(); cur=conn.cursor(dictionary=True)
    cur.execute("SELECT id,message,is_read,created_at FROM notifications WHERE user_id=%s ORDER BY created_at DESC",(session["user_id"],))
    rows=cur.fetchall(); cur.close(); conn.close()
    return respond(rows)

@app.post("/api/feedback")
@login_required()
def submit_feedback():
    data=request.get_json(silent=True) or {}; rating=data.get("rating"); message=str(data.get("message","")).strip()
    if not message: return respond(status=400,message="Please enter feedback.")
    conn=db(); cur=conn.cursor()
    student_id=get_student_id(cur,session["user_id"]) if session["role"]=="student" else None
    cur.execute("INSERT INTO feedback(student_id,rating,message) VALUES(%s,%s,%s)",(student_id,rating,message))
    conn.commit(); cur.close(); conn.close()
    return respond(message="Thank you for your feedback.",status=201)

@app.get("/api/admin/reports")
@login_required("admin")
def admin_reports():
    conn=db(); cur=conn.cursor(dictionary=True); result={}
    cur.execute("SELECT COUNT(*) AS total_books,COALESCE(SUM(total_copies),0) AS total_copies FROM books"); result["books"]=cur.fetchone()
    cur.execute("SELECT COUNT(*) AS total_students FROM students"); result["students"]=cur.fetchone()
    cur.execute("SELECT COUNT(*) AS issued_books FROM loans WHERE status='issued'"); result["issued"]=cur.fetchone()
    cur.execute("SELECT COUNT(*) AS overdue_books FROM loans WHERE status='issued' AND due_date<CURDATE()"); result["overdue"]=cur.fetchone()
    cur.execute("SELECT COALESCE(SUM(amount),0) AS pending_fines FROM fines WHERE payment_status='pending'"); result["pending_fines"]=cur.fetchone()
    cur.execute("SELECT COALESCE(SUM(amount),0) AS collected_fines FROM fines WHERE payment_status='paid'"); result["collected_fines"]=cur.fetchone()
    cur.close(); conn.close()
    return respond(result)

@app.get("/api/admin/overdue")
@login_required("admin")
def overdue_report():
    conn=db(); cur=conn.cursor(dictionary=True)
    cur.execute("""SELECT l.id,b.title,u.name AS student,l.due_date,DATEDIFF(CURDATE(),l.due_date) AS overdue_days
      FROM loans l JOIN books b ON b.id=l.book_id JOIN students s ON s.id=l.student_id
      JOIN users u ON u.id=s.user_id WHERE l.status='issued' AND l.due_date<CURDATE() ORDER BY l.due_date""")
    rows=cur.fetchall(); cur.close(); conn.close()
    return respond(rows)

@app.cli.command("create-admin")
def create_admin():
    """Create an admin account interactively; no default password is stored in the repository."""
    import getpass
    name=input("Admin name: ").strip(); email=input("Admin email: ").strip().lower()
    password=getpass.getpass("Admin password (8+ characters): ")
    if not name or not email or len(password)<8:
        print("Name/email required and password must be at least 8 characters."); return
    conn=db(); cur=conn.cursor()
    try:
        cur.execute("INSERT INTO users(name,email,password_hash,role) VALUES(%s,%s,%s,'admin')",
                    (name,email,generate_password_hash(password)))
        conn.commit(); print("Admin account created.")
    except mysql.connector.IntegrityError:
        conn.rollback(); print("That email is already registered.")
    finally:
        cur.close(); conn.close()

if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_DEBUG","false").lower()=="true")
