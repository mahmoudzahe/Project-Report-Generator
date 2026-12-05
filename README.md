# Project Report Generator

A browser-based React application for preparing a project status report and exporting the same data as an A4 client report (PDF) or a widescreen status meeting presentation (PowerPoint). No backend or online conversion service is required.

## Features

- Project details, overall status, executive summary, progress and budget.
- Milestones, risks and next steps, with calculated budget usage and milestone completion.
- Custom logo and primary color, form validation, local storage and one-click sample data.
- Searchable PDF text, paginated tables, repeated headers and page numbers.
- Editable PowerPoint text, tables and budget chart, continuation slides and speaker notes.
- Separate, on-demand export modules with loading and error states.

## Getting started

Use a Node.js version supported by Vite and npm.

```bash
npm ci
npm run dev
```

Open the local URL, enter project data or select **Load sample data**, then export either format.

```bash
npm run lint
npm run build
npm run preview
```

## Tech stack and structure

React, TypeScript, Vite, Material UI, React Hook Form, jsPDF, jsPDF-AutoTable and PptxGenJS.

| Location | Responsibility |
| --- | --- |
| `src/components/` | Report editor and controls |
| `src/hooks/` | Form state, persistence, report actions and export handling |
| `src/types/report.ts` | Typed report model |
| `src/data/` | Empty report and sample data |
| `src/utils/prepareReport.ts` | Shared formatting, report figures and filenames |
| `src/generators/` | Independent PDF and PowerPoint generators |

## Library decision: PDF

jsPDF + AutoTable and pdfmake were shortlisted because both create browser-side PDFs with native text and paginated tables. The standard html2pdf.js workflow rasterizes content; pdf-lib requires more manual table layout; PDFKit and React-pdf are viable but require more setup for this report's repeated table headers.

| Criterion | jsPDF 4.2.1 + AutoTable 5.0.9 | pdfmake 0.3.16 |
| --- | --- | --- |
| Output quality | Precise layout, native text, repeatable table headers | Declarative layout, automatic text flow and table pagination |
| TypeScript | Built-in declarations in both packages | Separate `@types/pdfmake` declarations |
| Bundle size | jsPDF minified UMD ~410 KB, plus AutoTable | Earlier 0.3.11 browser build ~1.01 MB plus ~835 KB default fonts; indicative only |
| Maintenance | Maintained; AutoTable supports jsPDF 4 | Maintained 0.3.x release line |
| License | MIT | MIT |

**Practical trial:** A standalone browser test generated the same A4 table containing 40 milestones with both libraries. Both produced two readable pages, repeated headers and page numbers, and retained searchable text. The files were 6.00 KiB (jsPDF) and 21.42 KiB (pdfmake). These are output file sizes, not library bundle sizes.

**Decision:** jsPDF + AutoTable provides direct control over the branded client report, typed APIs and table pagination. Switching to pdfmake would simplify automatic document flow but require rewriting the coordinate-based layout as a document definition and using its larger browser/font distribution.

References: [jsPDF](https://parallax.github.io/jsPDF/docs/) · [AutoTable demo](https://simonbengtsson.github.io/jsPDF-AutoTable/) · [pdfmake playground](https://bpampuch.github.io/pdfmake/playground.html) · [pdfmake docs](https://pdfmake.github.io/docs/0.3/)

## Library decision: PowerPoint

PptxGenJS and Docxtemplater were shortlisted to compare direct slide generation with template-based generation. pptx-automizer and officegen are primarily Node.js-oriented; manual OOXML would add unnecessary complexity.

| Criterion | PptxGenJS 4.0.x | Docxtemplater 3.71.0 + PizZip 3.2.0 |
| --- | --- | --- |
| Output quality | Native tables, charts and notes; dynamic slide creation | Preserves editable template elements; chart updates and slide duplication need commercial modules or custom code |
| TypeScript | Built-in declarations for slide, chart and table APIs | Built-in declarations; template tags are not type-checked |
| Bundle size | Published 4.0.1 browser bundle ~450 KB; final project chunk measured below | Core script, PizZip and template required; combined size not measured |
| Maintenance | Maintained with documented browser and Vite support | Maintained with browser documentation and commercial support |
| License | MIT | Free core MIT/GPLv3; commercial advanced modules |

**Practical trial:** Both browser-generated presentations contained eight widescreen slides, all 40 milestones in six native tables, and speaker notes on every slide. PptxGenJS generated the slides directly and included an editable budget chart with an embedded Excel workbook. Docxtemplater filled a fixed eight-slide template and displayed budget values as text. Both rendered in LibreOffice. File sizes were 246.80 KiB and 35.06 KiB respectively; the latter did not contain a chart, so this is not an equivalent size benchmark.

**Decision:** PptxGenJS provides editable charts, tables, speaker notes and variable slide counts without a fixed template or commercial modules. Switching to Docxtemplater would make template styling easier for non-developers but require additional handling for dynamic slide counts, charts and image replacement. Production uses the pinned version 4.0.0.

References: [PptxGenJS docs](https://gitbrent.github.io/PptxGenJS/) · [Docxtemplater browser guide](https://docxtemplater.com/docs/get-started-browser/) · [Chart module](https://docxtemplater.com/modules/chart/) · [Slides module](https://docxtemplater.com/modules/slides/)

The published browser distribution sizes above are indicative, not equivalent measurements of production bundles. The actual selected libraries were measured in the Vite build.

## Performance

Both generators use dynamic imports. The initial page does not load either export library, and each export loads only its own generator and required dependencies. The PDF's Arabic font is loaded on demand when required.

| Production JavaScript chunk | Minified | Gzip |
| --- | ---: | ---: |
| Main application | 539.13 KB | 174.45 KB |
| PDF generator | 435.20 KB | 141.58 KB |
| PowerPoint generator | 375.89 KB | 126.36 KB |

In the production preview, Network inspection confirmed an initial transfer of approximately 175 KB. Exporting PowerPoint increased the total to 302 KB, with the PPTX generator requested only after export and no PDF generator requested. The PDF export was also verified separately to load its generator on demand.

## Validation

| Scenario | Result |
| --- | --- |
| Standard sample | Two-page PDF and six-slide presentation; matching report figures |
| 40 milestones | PDF continues across pages with repeated headers; PowerPoint creates six milestone slides (11 slides total), retaining all rows |
| Empty risks | Clear empty-state message in both formats |
| Arabic client name | Rendered in both formats; PDF search verified in Brave |
| Custom branding | Uploaded image and primary color reflected in both exports, including the PowerPoint chart |
| Logo dimensions | PNG/JPEG validation, 10 MiB upload limit and aspect-ratio-preserving resizing to fit 1000 x 500 pixels |
| File integrity | PDF text and page structure inspected; PPTX rendered in LibreOffice with native chart, workbook, tables and notes |
| Code checks | ESLint and TypeScript production build passed |

The exported logo and color are independent of the editor's theme. The PDF is designed for a client-facing record; the PowerPoint emphasizes meeting discussion, key figures and decisions. Full RTL layout is outside the scope. Compatibility was checked with a browser PDF viewer and LibreOffice; Microsoft PowerPoint and Google Slides were not separately verified.

### Dependency note

`npm audit` reports a remaining high-severity transitive dependency finding in `image-size@1.2.1`, brought in by PptxGenJS 4.0.0. The normal audit fix did not resolve it. The application is browser-only and accepts PNG/JPEG logos, which are processed through Canvas; the reported issues concern other image parsers. The finding remains tracked by [GHSA-5p2g-fcmc-qvqq](https://github.com/advisories/GHSA-5p2g-fcmc-qvqq) and [GHSA-w3rx-r6r6-pgpr](https://github.com/advisories/GHSA-w3rx-r6r6-pgpr).
