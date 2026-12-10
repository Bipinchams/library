# My Learning Library

A digital library for students. Each subject is a book, and every lesson is explained in
simple English and Nepali.

| Book | Chapters |
| --- | --- |
| Java Programming | 28 |
| HTML | 17 |
| JavaScript | 32 |
| SQL and Database | 22 |
| CSS | 34 |
| PHP | 32 |

C, C++, Python, Computer Fundamentals, Networking, DSA, AI, Mathematics and IT
are on the "Not written yet" shelf with planned chapter lists. They have no lessons.

## Run it in VS Code

You need a current Node.js LTS version, 22.12 or newer (https://nodejs.org).

1. Unzip the project and open the folder in VS Code.
2. Open a terminal (Terminal > New Terminal).
3. Run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the address it prints, usually http://localhost:5173.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Makes the website in `dist/`, ready to upload to a host |
| `npm run build -- --mode single` | Makes one file, `dist-single/index.html`, that opens with a double click |
| `npm run preview` | Serves the built `dist/` on your computer |
| `npm run check` | Finds missing parts in your lessons |

## Where things are

```
src/
  content/books/<book>/book.json   title, colour, picture, description
  content/books/<book>/*.txt       the lessons
  content/planned.json             the "Not written yet" shelf
  content/parser.js                reads the lesson files
  components/                      Library, BookCard, BookReader, TableOfContents,
                                   ChapterNavigation, LessonContent, LanguageSwitcher,
                                   Quiz, ProgressTracker, BookmarkManager ...
  store/useStore.jsx               progress, bookmarks, notes, scores (localStorage)
  styles/                          colours and layout
public/images/                     your own photos
```

## Add a new book

1. Make a folder, for example `src/content/books/python/`.
2. Add `book.json`:

   ```json
   {
     "id": "python",
     "order": 7,
     "title": "Python",
     "titleNe": "पाइथन",
     "category": "Programming",
     "level": "Beginner to advanced",
     "color": "#2f5d8a",
     "emblem": "🐍",
     "description": "Learn Python from the first line.",
     "descriptionNe": "पहिलो line देखि Python सिक्नुहोस्।"
   }
   ```

   `id` must be the same as the folder name.
3. Add one or more lesson files such as `01-basics.txt`. Files are read in name order.
4. Remove the same subject from `src/content/planned.json`.

The book then appears on the shelf by itself.

## Add a lesson

A lesson file starts with the name of its part, then one or more lessons.
Where you see `~`, write English on the left and Nepali on the right.

```
%part Basics ~ आधार

=== hello
# Hello World ~ पहिलो program
@intro
Python is a programming language.
Python एउटा programming भाषा हो।
@why
It is easy to read.
यो पढ्न सजिलो छ।
@life
It is like giving instructions to a helper.
सहयोगीलाई निर्देशन दिए जस्तै हो।
@pics
🧑‍🍳 :: The helper ~ सहयोगी
@visual flow
Write code ~ code लेख्ने
Run it ~ चलाउने
@points
print :: Shows text on the screen. ~ Screen मा text देखाउँछ।
@code python
print("Namaste")
@lines
1 :: Prints one word. ~ एउटा शब्द देखाउँछ।
@output
Namaste
@run
The word appears.
शब्द देखिन्छ।
@use
Automating small jobs.
साना काम आफैँ गराउन।
@mcq
? Which shows text? ~ Text देखाउने कुन हो?
+ print
- input
! print writes to the screen. ~ print ले screen मा लेख्छ।
@qa
? What is Python? ~ Python के हो?
! A programming language. ~ Programming भाषा।
@task
? Print your name. ~ आफ्नो नाम देखाउनुहोस्।
print("Sita")
@summary
print shows text.
print ले text देखाउँछ।
```

Notes:

- Text sections take pairs of lines: English, then Nepali.
- `@visual` can be `flow`, `loop`, `chain`, `layers`, `boxes`, `tree` or `table`.
  In a `table`, write `> Title ~ शीर्षक`, then rows like `a | b | c`.
- `@code` with `html` also shows a live browser preview.
- A quiz question has exactly one `+` answer, some `-` answers and a `!` explanation.
- `@code`, `@lines`, `@output`, `@run` and `@use` can be left out for theory lessons.
- Run `npm run check` after editing.

## Pictures

Type an emoji in `@pics` or `book.json`. The matching 3D picture is copied into the
project when you run `npm run dev` or `npm run build`.

To use your own photo, put it in `public/images/` and write `photo:name.jpg` instead of
the emoji. Photos work with `npm run dev` and `npm run build`. The one-file build keeps
them as separate files, so they will not travel inside it.

## Saved data

Progress, bookmarks, notes and quiz scores stay in this browser (localStorage). They are
not shared between devices. "My progress > Reset progress" clears them.

## About the code examples

- JavaScript and SQL console results were compared with real runs (Node.js and SQLite).
- PHP results were compared with real runs (PHP 8.3 and MariaDB). The database examples
  need a database `school` and a user `student` with the password `secret`.
- CSS properties in the examples were checked in Chromium.
- Java programs were compiled and run. The JDBC program was only compiled, because it
  needs a MySQL server and its driver.
- The SQL account commands (`CREATE USER`, `GRANT`) are for MySQL and were not run.
  Stored procedures and some details differ between database systems.

## Credits

- Pictures: Microsoft Fluent Emoji (MIT licence), through `@lobehub/fluent-emoji-3d`.
- Fonts: Literata, Bricolage Grotesque and Noto Sans Devanagari (SIL Open Font Licence).
- Icons: Lucide. Animation: Framer Motion.
