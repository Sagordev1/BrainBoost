// প্রতিটা topic-এর একটা আলাদা quizKey আছে (html, css, javascript, java, cpp)
// mk() সঠিক উত্তরটা ১ম/২য়/৩য়/৪র্থ জায়গায় ঘুরিয়ে বসায়, যাতে সবসময় প্রথম option সঠিক না হয়।
function mk(i, question, correct, wrong) {
  const options = [...wrong];
  options.splice(i % 4, 0, correct);
  return { question, option1: options[0], option2: options[1], option3: options[2], option4: options[3], correctAnswer: correct };
}

const topics = [
  {
    quizKey: "html", title: "HTML", description: "Test your HTML fundamentals.", durationMinutes: 10, sortOrder: 1,
    questions: [
      ["Which tag defines the largest heading?", "<h1>", ["<h6>", "<head>", "<heading>"]],
      ["Which attribute gives an image alternative text?", "alt", ["title", "src", "caption"]],
      ["Which semantic element is meant for the main navigation links?", "<nav>", ["<menu-bar>", "<links>", "<section>"]],
      ["Which is the correct HTML for a hyperlink?", '<a href="https://example.com">Link</a>', ['<link src="https://example.com">Link</link>', '<a url="https://example.com">Link</a>', '<href="https://example.com">Link</href>']],
      ["Which tag creates an ordered (numbered) list?", "<ol>", ["<ul>", "<li>", "<dl>"]],
      ["What does <!DOCTYPE html> do?", "Tells the browser to render the page as HTML5", ["Imports the CSS file", "Creates the page title", "Starts a JavaScript block"]],
      ["Which input type gives built-in e-mail validation?", "email", ["text", "mail", "address"]],
      ["Which element holds metadata that is not shown on the page?", "<head>", ["<body>", "<footer>", "<main>"]],
      ["Which attribute opens a link in a new tab?", 'target="_blank"', ['rel="new"', 'href="_new"', 'open="tab"']],
      ["Which tag defines a table row?", "<tr>", ["<td>", "<th>", "<row>"]],
    ],
  },
  {
    quizKey: "css", title: "CSS", description: "Practice layouts, Flexbox and Grid.", durationMinutes: 10, sortOrder: 2,
    questions: [
      ["Which property changes the text color?", "color", ["font-color", "text-style", "foreground"]],
      ["Which selector targets the element with id=\"main\"?", "#main", [".main", "main", "*main"]],
      ["Which declaration turns an element into a flex container?", "display: flex;", ["flex: container;", "position: flex;", "layout: flex;"]],
      ["Order of the box model layers from the inside out?", "content, padding, border, margin", ["content, margin, border, padding", "margin, border, padding, content", "padding, content, border, margin"]],
      ["Which property controls the space between an element's border and its content?", "padding", ["margin", "gap", "spacing"]],
      ["Which declaration creates a grid container?", "display: grid;", ["grid: on;", "display: table-grid;", "position: grid;"]],
      ["Which unit is relative to the root element's font size?", "rem", ["em", "px", "vh"]],
      ["Which property sets the stacking order of positioned elements?", "z-index", ["order", "stack-level", "layer"]],
      ["Which selector matches <p> elements that are DIRECT children of a <div>?", "div > p", ["div p", "div + p", "div ~ p"]],
      ["Which flexbox property aligns items along the main axis?", "justify-content", ["align-items", "align-content", "flex-wrap"]],
    ],
  },
  {
    quizKey: "javascript", title: "JavaScript", description: "Improve your JS programming skills.", durationMinutes: 10, sortOrder: 3,
    questions: [
      ["What does typeof null return?", '"object"', ['"null"', '"undefined"', '"number"']],
      ["Which keyword declares a block-scoped variable that cannot be reassigned?", "const", ["var", "let", "static"]],
      ["What is the result of [1, 2, 3].map(x => x * 2)?", "[2, 4, 6]", ["[1, 2, 3]", "6", "[2, 3, 4]"]],
      ["What is the difference between === and ==?", "=== compares value and type, == converts types first", ["=== is slower and only works on numbers", "They are exactly the same", "== compares type only"]],
      ["What does JSON.parse() do?", "Converts a JSON string into a JavaScript value", ["Converts an object into a JSON string", "Sends JSON to the server", "Validates HTML"]],
      ["Which array method adds an element to the end?", "push()", ["pop()", "shift()", "unshift()"]],
      ['What is the result of "5" + 3?', '"53"', ["8", "NaN", "53 as a number"]],
      ["Which Promise method waits for ALL promises to fulfil?", "Promise.all", ["Promise.race", "Promise.any", "Promise.next"]],
      ["What is a closure?", "A function that remembers variables from its outer scope", ["A function with no parameters", "A way to close the browser tab", "A loop that never ends"]],
      ["Which array method removes the LAST element?", "pop()", ["shift()", "splice(0)", "slice()"]],
    ],
  },
  {
    quizKey: "java", title: "Java", description: "Object-Oriented Programming concepts.", durationMinutes: 10, sortOrder: 4,
    questions: [
      ["Which keyword is used to inherit from a class?", "extends", ["implements", "inherits", "super"]],
      ["What is the correct signature of Java's entry point?", "public static void main(String[] args)", ["public void main(String args)", "static int main()", "public static main(String[] args)"]],
      ["Which of these is NOT a primitive type?", "String", ["int", "boolean", "char"]],
      ["Hiding internal data behind private fields and public getters/setters is called?", "Encapsulation", ["Polymorphism", "Inheritance", "Abstraction only"]],
      ["Which keyword prevents a method from being overridden?", "final", ["static", "private class", "sealed void"]],
      ["What is the default value of an int instance variable?", "0", ["null", "1", "undefined"]],
      ["Which collection does NOT allow duplicate elements?", "HashSet", ["ArrayList", "LinkedList", "Vector"]],
      ["Which keyword is used by a class to implement an interface?", "implements", ["extends", "interface", "uses"]],
      ["What does JVM stand for?", "Java Virtual Machine", ["Java Variable Method", "Joint Version Manager", "Java Verified Module"]],
      ["Which construct is used to handle exceptions?", "try-catch", ["if-else", "switch-case", "do-while"]],
    ],
  },
  {
    quizKey: "cpp", title: "C++", description: "Data Structures and Algorithms.", durationMinutes: 10, sortOrder: 5,
    questions: [
      ["Which operator accesses a member through a pointer?", "->", [".", "::", "&"]],
      ["Which header is required for cout?", "<iostream>", ["<stdio.h>", "<string>", "<cmath>"]],
      ["What is the time complexity of binary search on a sorted array?", "O(log n)", ["O(n)", "O(n log n)", "O(1)"]],
      ["Which STL container follows LIFO order?", "stack", ["queue", "deque", "set"]],
      ["What does `int &r = x;` declare?", "A reference to x", ["A pointer to x", "A copy of x", "A constant x"]],
      ["Which keyword allocates memory dynamically on the heap?", "new", ["malloc_new", "alloc", "create"]],
      ["Which STL container stores key-value pairs sorted by key?", "map", ["unordered_map", "vector", "list"]],
      ["Which line declares a constant integer?", "const int x = 5;", ["int const = x 5;", "constant int x = 5;", "int x = const 5;"]],
      ["What is the average time complexity of std::sort?", "O(n log n)", ["O(n)", "O(n^2)", "O(log n)"]],
      ["What does 7 / 2 evaluate to when both are int?", "3", ["3.5", "4", "2"]],
    ],
  },
].map((t) => ({
  ...t,
  questions: t.questions.map(([question, correct, wrong], i) => mk(i, question, correct, wrong)),
}));

module.exports = { topics };