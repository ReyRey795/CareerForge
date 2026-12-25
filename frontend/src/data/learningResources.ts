export type LearningResource = {
  provider: string
  title: string
  url: string
  practice: string
}

export const learningResources: Record<string, LearningResource> = {
  React: {
    provider: 'React', title: 'React Quick Start',
    url: 'https://react.dev/learn',
    practice: 'Build a component that manages state and displays a list.',
  },
  TypeScript: {
    provider: 'TypeScript', title: 'TypeScript Handbook',
    url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
    practice: 'Convert a JavaScript utility to TypeScript using typed parameters and return values.',
  },
  JavaScript: {
    provider: 'MDN', title: 'JavaScript fundamentals',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting',
    practice: 'Build a small interactive form with validation.',
  },
  HTML: {
    provider: 'MDN', title: 'Structuring content with HTML',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
    practice: 'Create an accessible profile page using semantic HTML.',
  },
  CSS: {
    provider: 'MDN', title: 'CSS styling basics',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics',
    practice: 'Style a responsive webpage using Flexbox and Grid.',
  },
  'Tailwind CSS': {
    provider: 'Tailwind CSS', title: 'Styling with utility classes',
    url: 'https://tailwindcss.com/docs/styling-with-utility-classes',
    practice: 'Build a responsive dashboard card using utility classes.',
  },
  'Next.js': {
    provider: 'Vercel', title: 'Learn Next.js',
    url: 'https://nextjs.org/learn',
    practice: 'Build a small application with routes and reusable layouts.',
  },
  'Node.js': {
    provider: 'Node.js', title: 'Introduction to Node.js',
    url: 'https://nodejs.org/learn/getting-started/introduction-to-nodejs',
    practice: 'Create a local HTTP server that returns JSON.',
  },
  Express: {
    provider: 'Express', title: 'Express getting started',
    url: 'https://expressjs.com/en/starter/installing/',
    practice: 'Build an API with GET and POST routes and input validation.',
  },
  Python: {
    provider: 'Python', title: 'The Python Tutorial',
    url: 'https://docs.python.org/3/tutorial/',
    practice: 'Write a script that reads a CSV and summarizes the data.',
  },
  Java: {
    provider: 'Dev.java', title: 'Java tutorials',
    url: 'https://dev.java/learn/',
    practice: 'Create a console application using classes and collections.',
  },
  'C#': {
    provider: 'Microsoft Learn', title: 'Explore C#',
    url: 'https://learn.microsoft.com/en-us/dotnet/csharp/tour-of-csharp/',
    practice: 'Build a console application using classes and exception handling.',
  },
  '.NET': {
    provider: 'Microsoft Learn', title: 'Get started with .NET',
    url: 'https://learn.microsoft.com/en-us/dotnet/core/get-started',
    practice: 'Create and test a small .NET application.',
  },
  FastAPI: {
    provider: 'FastAPI', title: 'FastAPI tutorial',
    url: 'https://fastapi.tiangolo.com/tutorial/',
    practice: 'Build a typed API with input validation and automated tests.',
  },
  GraphQL: {
    provider: 'GraphQL', title: 'Learn GraphQL',
    url: 'https://graphql.org/learn/',
    practice: 'Define a small schema and practice queries and mutations.',
  },
  Git: {
    provider: 'Git', title: 'Pro Git book',
    url: 'https://git-scm.com/book/en/v2',
    practice: 'Create a repository, work on a branch, and merge changes.',
  },
  GitHub: {
    provider: 'GitHub Learn', title: 'GitHub Skills',
    url: 'https://learn.github.com/skills',
    practice: 'Complete an introductory repository and pull-request exercise.',
  },
  Jest: {
    provider: 'Jest', title: 'Getting started with Jest',
    url: 'https://jestjs.io/docs/getting-started',
    practice: 'Write unit tests covering success and error cases.',
  },
  Vitest: {
    provider: 'Vitest', title: 'Vitest guide',
    url: 'https://vitest.dev/guide/',
    practice: 'Add regression tests to a TypeScript utility.',
  },
  AWS: {
    provider: 'AWS', title: 'Overview of Amazon Web Services',
    url: 'https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html',
    practice: 'Design a sample cloud architecture on paper before creating paid resources.',
  },
  Azure: {
    provider: 'Microsoft Learn', title: 'Azure cloud concepts',
    url: 'https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/',
    practice: 'Diagram a virtual network and identify its security boundaries.',
  },
  Docker: {
    provider: 'Docker', title: 'Docker Learn',
    url: 'https://docs.docker.com/learn/',
    practice: 'Create a Dockerfile, build an image, and run a local container.',
  },
  Kubernetes: {
    provider: 'Kubernetes', title: 'Kubernetes basics',
    url: 'https://kubernetes.io/docs/tutorials/kubernetes-basics/',
    practice: 'Deploy a sample application to a local Kubernetes cluster.',
  },
  Linux: {
    provider: 'Ubuntu', title: 'Linux command line for beginners',
    url: 'https://ubuntu.com/tutorials/command-line-for-beginners',
    practice: 'Practice file permissions, directories, and basic shell commands.',
  },
  MongoDB: {
    provider: 'MongoDB', title: 'Getting started with MongoDB',
    url: 'https://www.mongodb.com/docs/manual/tutorial/getting-started/',
    practice: 'Create a local collection and perform CRUD operations.',
  },
  PostgreSQL: {
    provider: 'PostgreSQL', title: 'PostgreSQL tutorial',
    url: 'https://www.postgresql.org/docs/current/tutorial.html',
    practice: 'Create related tables and query them using JOINs.',
  },
  SQL: {
    provider: 'SQLBolt', title: 'Interactive SQL lessons',
    url: 'https://sqlbolt.com/',
    practice: 'Complete exercises on filtering, JOINs, and aggregates.',
  },
  'REST APIs': {
    provider: 'MDN', title: 'REST concepts',
    url: 'https://developer.mozilla.org/en-US/docs/Glossary/REST',
    practice: 'Build and test a local CRUD API with appropriate HTTP status codes.',
  },
  'CI/CD': {
    provider: 'GitHub Docs', title: 'GitHub Actions quickstart',
    url: 'https://docs.github.com/en/actions/get-started/quickstart',
    practice: 'Automate linting, testing, and builds on a pull request.',
  },
  Agile: {
    provider: 'Agile Manifesto', title: 'Agile values and principles',
    url: 'https://agilemanifesto.org/',
    practice: 'Break a small project into incremental deliverables and a prioritised backlog.',
  },
  Scrum: {
    provider: 'Scrum Guides', title: 'The Scrum Guide',
    url: 'https://scrumguides.org/scrum-guide.html',
    practice: 'Create a sample sprint goal, backlog, and review plan.',
  },
}