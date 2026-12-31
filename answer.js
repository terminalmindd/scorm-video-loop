chrome.runtime.onMessage.addListener((question, sender, reply) => {
  if (question.type !== 'answer' || new URL(sender.url).hostname !== 'medianew.vidobu.com') return;
  async function solve() {
    if (!globalThis.LanguageModel || await LanguageModel.availability() !== 'available') return null;
    const model = await LanguageModel.create();
    try {
      const result = await model.prompt(
        'Solve this Turkish multiple-choice question using the lesson context. Return only the 1-based option number.\n' +
        JSON.stringify({ lesson: question.lesson, question: question.prompt, choices: question.choices })
      );
      return /^\d+$/.test(result.trim()) ? Number(result.trim()) - 1 : null;
    } finally {
      model.destroy();
    }
  }
  solve().then(reply, () => reply(null));
  return true;
});
