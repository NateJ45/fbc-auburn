// Safe to edit by hand
// What a message is about, read from the editor's own wording of the first question on the Contact
// form. The form uses it to answer a link such as /contact/?topic=care (src/components/
// ContactForm.tsx), and the church's sign to choose its words (src/lib/church-sign.ts).

/** ?topic= values and the list answers they pick. */
export const TOPIC_MATCH: Record<string, RegExp> = {
  visit: /(planning|going|want) to visit/i,
  care: /needs a visit|hospital/i,
  question: /question/i,
  other: /something else|other/i,
};
