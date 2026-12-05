# CRDTs presentation

A reveal.js presentation about conflict-free replicated data types (CRDTs), starting with a small baseline deck.

## Development setup

This project uses Nix and direnv to load a reproducible development shell.

1. Install [Nix](https://nixos.org/download/) and [direnv](https://direnv.net/).
2. Enable direnv in your shell.
3. Allow this project once:

```bash
direnv allow
```

Install the pinned JavaScript tools:

```bash
just install
```

The shell provides Node.js and `just` automatically whenever you enter the project directory.

## Run locally

Serve the project with browser auto-reload:

```bash
just serve
```

Open [http://localhost:8000](http://localhost:8000). Use `just serve 3000` to choose another port.

Useful commands:

```bash
just check       # check for slide overflow
just screenshots # create a PDF and slide screenshots
```

The deck is `index.html`, with presentation styling in `styles.css`. Reveal.js and the optional icon/chart dependencies are loaded from CDNs, so an internet connection is needed for the full presentation.