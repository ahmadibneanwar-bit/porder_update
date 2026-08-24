# Finora

Finora is a small Angular 16 café menu application.

## Requirements

- Node.js 18
- npm

Angular 16 does not support Node.js 24. If multiple Node versions are installed,
select Node 18 before installing dependencies or running the application.

## Setup

```powershell
npm.cmd ci
npm.cmd start
```

Open `http://localhost:4200` if the browser does not open automatically.

## Validation

```powershell
npm.cmd test
npm.cmd run build
```

`npm.cmd test` performs a development compilation, including Angular template
checking. `npm.cmd run build` creates an optimized production bundle in
`dist/finora`.

## Project layout

- `src/app/header` contains the site header and navigation.
- `src/app/menu-page` contains the menu page and its sample menu data.
- `src/app/footer` contains the site footer.
- `src/assets` is reserved for images, icons, fonts, videos, and data files.
- `src/styles.scss` contains global styles.
