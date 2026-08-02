# AI Usage Disclosure

## Overview

AI-assisted tools were used during the frontend development process for planning, code suggestions, debugging, and user-interface styling.

The tools used were:

* ChatGPT
* GitHub Copilot
* Claude Code

All generated suggestions were reviewed, adapted to the project structure, and tested before being included in the final implementation.

## ChatGPT

ChatGPT was used for:

* Brainstorming frontend architecture
* Planning authentication and session restoration
* Debugging React, TypeScript, Axios, and React Query issues
* Reviewing pagination and cart behavior
* Improving component structure
* Organizing project documentation
* Explaining implementation decisions

Examples include:

* Axios access-token and refresh-token handling
* Zustand authentication state
* React Query cache invalidation
* Product pagination
* Cart quantity validation
* Login and logout flows
* Documentation structure

## GitHub Copilot

GitHub Copilot was used for inline code suggestions and autocomplete.

It assisted with:

* React component boilerplate
* TypeScript interfaces
* React Query hooks
* Axios service functions
* Form validation
* Event handlers
* Repetitive JSX and styling classes
* Minor refactoring suggestions

Copilot suggestions were reviewed before being accepted and were adjusted when they did not match the existing architecture or API response structure.

## Claude Code

Claude Code was mainly used for the visual theme and styling of the frontend.

It assisted with:

* Page layouts
* Product-card styling
* Cart and checkout layouts
* Responsive behavior
* Colors, spacing, and typography
* Loading and empty states
* shadcn/ui component styling
* Improving visual consistency across pages

Claude Code was also used to review and refine some frontend components.

## Development Workflow

The general workflow was:

```text
Define the feature
        ↓
Plan the implementation
        ↓
Write the initial code
        ↓
Use AI tools for suggestions or review
        ↓
Adapt the output to the project
        ↓
Run and test the feature
        ↓
Fix errors and validate behavior
```

## Human Review

AI-generated output was not accepted automatically.

All suggestions were checked against:

* The assessment requirements
* The backend API
* The final route structure
* TypeScript types
* Browser behavior
* Network responses
* Authentication behavior
* Responsive layouts
* Loading and error states

The final implementation and engineering decisions remained the responsibility of the developer.

## Final Statement

AI tools were used as development assistants for brainstorming, code completion, debugging, styling, and documentation.

ChatGPT supported planning and debugging, GitHub Copilot supported code suggestions, and Claude Code was primarily used for frontend theme and styling.

All final code was reviewed, modified where necessary, and tested before submission.
