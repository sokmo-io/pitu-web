# Working on the Pitu website

The site of Pitu. `README.md` says how it is built and published.

## Commands

```sh
npm install
npm run sync -- ../pitu   # after a change of Pitu's documents
npm run dev
npm run typecheck && npm test && npm run build && npm run check:html && npm run check:links   # all five must pass
```

## Code practice

The same in every Sokmo repository. SOLID, DRY, KISS and clean code, as far as they make the next change easier and no further.

**How code is written**

- **One responsibility.** A file, a component, a module and a function each have one reason to change. No god files and no god components.
- **One place for a rule.** One function decides, and everything else asks it. Code that only looks alike may stay apart.
- **Dependencies go one way.** What decides knows nothing of what shows it or sends it.
- **Wrong states cannot be written.** Types and enums instead of texts, positions in a list or several flags.
- **Derive, do not copy.** What follows from other state is calculated, and what one answer needs twice is read once.
- **An error is never a good answer.** What cannot be read is unknown. One failure does not stop unrelated work.
- **No layer without a need.** No wrapper, option or abstraction for a later day.
- **Few ways through one part.** When a function has many branches, its decisions move into small functions with a name. A plain table of cases may be long.
- **Look first.** Use the part that is there, and name and place a new one like its neighbours.

**How code is changed**

- The steps and their order, from the issue to the merge, are in [How a change gets into main](https://github.com/sokmo-io/.github/blob/main/WORKFLOW.md).
- Every change belongs to an issue, and a pull request has one topic. A bug gets its issue before its repair.
- A repair comes with a test that fails without it.
- Before you add to a part that is already large, split it first, in a change of its own. Split by responsibility, never to get under a number.
- Moving code changes no behaviour. The old tests pass unchanged, and what people see or measure is compared before and after.
- Run every check of CI before a push and look at its exit code. A warning is a failure.
- An exception from a check says why, beside it, and is as narrow as it can be. A rule that is off for everything says why too.
- A second reader reviews the change before the merge. Each finding is checked in the code before it is repaired or refused.
- The documentation and the changelog change together with the code.

**What is tested**

- Tests check what the program does for the person or program that uses it, not how it is built inside.
- Input from outside is tested with wrong, very large and hostile values. It never causes a crash or a wait without end.
- A test does not depend on the clock, on the order of tests or on another service. One that fails now and then is a bug with its own issue.
- No test is removed, skipped or loosened to get a change through. When behaviour goes away, its test goes with it, and the pull request says so.

**What stays safe**

- No password, key, token, customer data, private project or real server address in code, tests, pictures, issues or logs. Examples use `example.com` and the addresses reserved for documentation.
- Every action checks on the server who may do it. Hiding a button is not a check.
- Input never becomes part of a command, a query, a path or a page without the safe way that the framework or the language offers.
- A change gives no program more rights than it needs. A weakness is reported privately, never in an issue.
- A step that can stop in the middle can run again without harm. What cannot be undone is asked first and says what will be lost.
- A new dependency needs a reason in the pull request, a licence that fits MIT, and care from its owners. A few lines of our own are often better.

**What people see**

- Every screen has the same look and uses the shared components. It works on a phone and a desktop, with the keyboard, in light and dark, and with long names and long lists.
- A message says what happened, then one thing to do.
- Text is plain, exact and true today. A number names its measure and can be checked.

**How CI stays fast**

- No test and no check is left out to save time. What is done twice is taken away.
- One build serves every job that needs the same program. A job whose setup takes longer than its work is joined with others.
- Measure the last runs before and after a change of CI: the wait, the machine minutes and the job that ends last. What is not faster is taken out again.
- A list of tests comes from the folder, so a new test runs by itself. A run counts only when every part says that it finished.
- Small changes that belong together share a pull request, because each one pays for a whole run.

### In this repository

- Never edit `app/generated/`. The documents belong to the Pitu repository, and `npm run sync` brings them here.
- Every speed figure comes from the sync (`app/generated/bench.json`) and has a published run in `bench/results/` of Pitu. A sentence names the measure of its number.
- A graphic shows what the server does.
- Style with Tailwind classes next to the markup, as in the panel and on sokmo.io, and with the colour names of `app/app.css`. What repeats becomes a component, not a class of its own. Use the classes of the newest Tailwind and no deprecated ones, and a value of its scale before a value in brackets. `app.css` holds the theme, the defaults of elements and what classes cannot say. No page has a style file of its own.
- Look at each changed page at 360 and 1440 pixels, in light and dark. Nothing moves while a person scrolls.
