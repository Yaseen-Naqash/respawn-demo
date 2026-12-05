/**
 * HTML lives in /html. EJS only fills dynamic values and repeats list items.
 * The templates are local, trusted project files. User content is escaped by esc().
 */
const templateCache = new Map();
const templatesReady = loadTemplates();
async function loadTemplates() {
  const response = await fetch("./js/template-list.json");
  if (!response.ok) throw new Error("فهرست قالب‌ها بارگذاری نشد.");
  const names = await response.json();
  await Promise.all(
    names.map(async (name) => {
      const response = await fetch("./html/" + name);
      if (!response.ok) throw new Error("قالب بارگذاری نشد · " + name);
      const source = await response.text();
      templateCache.set(
        name,
        ejs.compile(source, {
          filename: name,
        }),
      );
    }),
  );
}
function renderTemplate(name, values = {}) {
  const template = templateCache.get(name);
  if (!template) throw new Error("قالب آماده نیست · " + name);
  return template(values).trim();
}
