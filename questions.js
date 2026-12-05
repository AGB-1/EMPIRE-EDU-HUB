/* ===== ANSWERED QUESTIONS =====
   HOW TO ADD A QUESTION
   1. A visitor sends a question. You see it in Netlify: Forms > questions.
   2. Write your answer.
   3. Copy the EXAMPLE below and paste it as the FIRST block after the [ at the bottom of this file
      (newest on top). Keep the comma after the closing }.
   4. To remove one, delete its block.

   name     = who asked (optional, e.g. "Tola" or "Anonymous")
   date     = date text, e.g. "4 Dec 2026"
   question = the question
   answer   = your answer

   The page shows the 5 newest (the top 5). "Show more" shows the rest, 5 at a time.

   EXAMPLE:

   {
     name: "Tola",
     date: "4 Dec 2026",
     question: "Write the question here.",
     answer: "Write your answer here."
   },
*/

window.QUESTIONS = [
  {
    name: "Tola",
    date: "4 Dec 2026",
    question: "When does JAMB registration open?",
    answer: "Dates change every year. Message us on WhatsApp and we will confirm the current date."
  },
  {
    name: "Amina",
    date: "30 Nov 2026",
    question: "Do you handle CAC registration?",
    answer: "Yes. Send us your business name options on WhatsApp and we will guide you."
  },
  {
    name: "Chidi",
    date: "28 Nov 2026",
    question: "Can you help with Post-UTME registration?",
    answer: "Yes. Tell us your school and course and we will walk you through it."
  },
];
