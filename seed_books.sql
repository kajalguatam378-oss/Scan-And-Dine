USE pageturn_library;

INSERT IGNORE INTO categories(name) VALUES
('Biography'), ('Fiction'), ('Literature'), ('Self Help'),
('Children'), ('Comedy'), ('Romance');

INSERT IGNORE INTO authors(name) VALUES
('A. P. J. Abdul Kalam'), ('Arun Tiwari'), ('Paulo Coelho'),
('Ruskin Bond'), ('R. K. Narayan'), ('James Clear'),
('E. B. White'), ('Rudyard Kipling'), ('Roald Dahl'),
('Eric Carle'), ('Vishnu Sharma'), ('Jeff Kinney'),
('Andy Griffiths'), ('Richard Atwater'), ('Barbara Robinson'),
('L. M. Montgomery'), ('Jane Austen'), ('Louisa May Alcott'),
('Jennifer E. Smith');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Wings of Fire', a.id, c.id,
       'An inspiring autobiography about the life, learning and journey of Dr. A. P. J. Abdul Kalam.', 2
FROM authors a JOIN categories c ON c.name='Biography'
WHERE a.name='A. P. J. Abdul Kalam'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Wings of Fire');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The Alchemist', a.id, c.id,
       'A thoughtful novel about dreams, courage and finding your path.', 2
FROM authors a JOIN categories c ON c.name='Fiction'
WHERE a.name='Paulo Coelho'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The Alchemist');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The Blue Umbrella', a.id, c.id,
       'A gentle, easy-to-read story set in the hills of India.', 2
FROM authors a JOIN categories c ON c.name='Literature'
WHERE a.name='Ruskin Bond'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The Blue Umbrella');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Malgudi Days', a.id, c.id,
       'Memorable short stories about everyday life in the fictional town of Malgudi.', 2
FROM authors a JOIN categories c ON c.name='Fiction'
WHERE a.name='R. K. Narayan'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Malgudi Days');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Atomic Habits', a.id, c.id,
       'A practical book about building helpful habits through small, consistent changes.', 2
FROM authors a JOIN categories c ON c.name='Self Help'
WHERE a.name='James Clear'
  AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Atomic Habits');

-- Five child-friendly books
INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Charlotte''s Web', a.id, c.id, 'A warm story of friendship between a pig and a spider.', 2
FROM authors a JOIN categories c ON c.name='Children' WHERE a.name='E. B. White'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Charlotte''s Web');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The Jungle Book', a.id, c.id, 'Adventures of Mowgli growing up in the jungle.', 2
FROM authors a JOIN categories c ON c.name='Children' WHERE a.name='Rudyard Kipling'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The Jungle Book');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Matilda', a.id, c.id, 'A clever young girl discovers the joy and power of reading.', 2
FROM authors a JOIN categories c ON c.name='Children' WHERE a.name='Roald Dahl'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Matilda');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The Very Hungry Caterpillar', a.id, c.id, 'A colourful picture book for young readers learning about food and counting.', 2
FROM authors a JOIN categories c ON c.name='Children' WHERE a.name='Eric Carle'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The Very Hungry Caterpillar');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Panchatantra: Selected Stories', a.id, c.id, 'Short animal tales that share simple lessons and wisdom.', 2
FROM authors a JOIN categories c ON c.name='Children' WHERE a.name='Vishnu Sharma'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Panchatantra: Selected Stories');

-- Five comedy and humorous books
INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Diary of a Wimpy Kid', a.id, c.id, 'Funny illustrated diary entries about school, family and friendship.', 2
FROM authors a JOIN categories c ON c.name='Comedy' WHERE a.name='Jeff Kinney'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Diary of a Wimpy Kid');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The 13-Storey Treehouse', a.id, c.id, 'A playful, silly adventure in an extraordinary treehouse.', 2
FROM authors a JOIN categories c ON c.name='Comedy' WHERE a.name='Andy Griffiths'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The 13-Storey Treehouse');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Mr. Popper''s Penguins', a.id, c.id, 'A funny family story about a man whose home fills with penguins.', 2
FROM authors a JOIN categories c ON c.name='Comedy' WHERE a.name='Richard Atwater'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Mr. Popper''s Penguins');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The Best Christmas Pageant Ever', a.id, c.id, 'A humorous story about an unforgettable school Christmas play.', 2
FROM authors a JOIN categories c ON c.name='Comedy' WHERE a.name='Barbara Robinson'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The Best Christmas Pageant Ever');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Swami and Friends', a.id, c.id, 'A light-hearted classic about a schoolboy and his friends in Malgudi.', 2
FROM authors a JOIN categories c ON c.name='Comedy' WHERE a.name='R. K. Narayan'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Swami and Friends');

-- Five gentle romance / love-story books
INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Anne of Green Gables', a.id, c.id, 'A classic coming-of-age story with friendship and gentle romance.', 2
FROM authors a JOIN categories c ON c.name='Romance' WHERE a.name='L. M. Montgomery'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Anne of Green Gables');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Pride and Prejudice', a.id, c.id, 'A classic story of relationships, misunderstandings and love.', 2
FROM authors a JOIN categories c ON c.name='Romance' WHERE a.name='Jane Austen'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Pride and Prejudice');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Little Women', a.id, c.id, 'A family story about four sisters, growing up, friendship and love.', 2
FROM authors a JOIN categories c ON c.name='Romance' WHERE a.name='Louisa May Alcott'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Little Women');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'The Statistical Probability of Love at First Sight', a.id, c.id, 'A contemporary young-adult story about an unexpected connection and a chance meeting.', 2
FROM authors a JOIN categories c ON c.name='Romance' WHERE a.name='Jennifer E. Smith'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='The Statistical Probability of Love at First Sight');

INSERT INTO books (title, author_id, category_id, description, total_copies)
SELECT 'Emma', a.id, c.id, 'A classic romantic comedy about friendship, matchmaking and learning to understand others.', 2
FROM authors a JOIN categories c ON c.name='Romance' WHERE a.name='Jane Austen'
AND NOT EXISTS (SELECT 1 FROM books b WHERE b.title='Emma');
