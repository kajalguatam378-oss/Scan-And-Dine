USE pageturn_library;

INSERT IGNORE INTO categories(name) VALUES
('Biography'), ('Fiction'), ('Literature'), ('Self Help');

INSERT IGNORE INTO authors(name) VALUES
('A. P. J. Abdul Kalam'),
('Arun Tiwari'),
('Paulo Coelho'),
('Ruskin Bond'),
('R. K. Narayan'),
('James Clear');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Wings of Fire', a.id, c.id,
       'An inspiring autobiography about the life, learning and journey of Dr. A. P. J. Abdul Kalam.',
       2
FROM authors a JOIN categories c ON c.name='Biography'
WHERE a.name='A. P. J. Abdul Kalam'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Wings of Fire');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The Alchemist', a.id, c.id,
       'A simple, thoughtful novel about dreams, courage and finding your path.',
       2
FROM authors a JOIN categories c ON c.name='Fiction'
WHERE a.name='Paulo Coelho'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The Alchemist');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The Blue Umbrella', a.id, c.id,
       'A gentle, easy-to-read story set in the hills of India.',
       2
FROM authors a JOIN categories c ON c.name='Literature'
WHERE a.name='Ruskin Bond'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The Blue Umbrella');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Malgudi Days', a.id, c.id,
       'A collection of memorable short stories about everyday life in the fictional town of Malgudi.',
       2
FROM authors a JOIN categories c ON c.name='Fiction'
WHERE a.name='R. K. Narayan'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Malgudi Days');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Atomic Habits', a.id, c.id,
       'A practical book about building helpful habits through small, consistent changes.',
       2
FROM authors a JOIN categories c ON c.name='Self Help'
WHERE a.name='James Clear'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Atomic Habits');
