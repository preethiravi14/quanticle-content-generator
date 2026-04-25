# Brand Content Studio Lite — PRD

## 1. Overview

**Brand Content Studio Lite** is a lightweight, locally hosted internal tool for a single brand. It enables brand managers to generate downloadable, on-brand social content using:

- a **Figma link** for brand guidelines
- a **manual brief** containing a topic and platform

The tool generates final content for:

- **LinkedIn**
- **Instagram**
- **X**

Supported output types:

- **Static posts**
- **Carousel posts**

Generated outputs include:

- **Body copy**
- **Branded static images**
- **Infographic-style creatives**
- **Carousel slide images**

This version is intentionally optimized for:

- low cost
- local hosting
- minimal infrastructure
- downloadable outputs
- no database dependency

---

## 2. Objective

Build a low-cost internal content creation tool that helps brand managers create social-ready branded content faster, with reasonable brand consistency, without relying on cloud infrastructure or a database.

---

## 3. Problem Statement

Brand managers often need quick social content for multiple platforms, but creating branded posts manually takes time and usually depends on designers for even simple requests.

The current process is likely:

- manual
- repetitive
- inconsistent
- slow for small turnaround requests

The tool should reduce that effort by converting a simple content brief into downloadable branded assets using reusable templates and locally stored brand configuration.

---

## 4. Goals

### Primary Goals

- Generate final downloadable branded content from a minimal brief
- Reuse brand rules from a Figma-based setup
- Keep hosting and operating costs low
- Avoid unnecessary system complexity
- Support fast generation of static posts and carousels

### Success Criteria

- Brand manager can generate a usable first draft quickly
- Outputs are downloadable without external tooling
- Outputs are visually aligned with brand basics
- Tool can run locally with minimal setup
- Maintenance overhead remains low

---

## 5. Users

### Primary User

**Brand Manager**

Responsibilities in the tool:

- provide brand guideline reference through Figma link
- enter topic and platform manually
- choose output type
- generate content
- review results
- download final outputs

---

## 6. Scope

### In Scope for MVP

#### Inputs

- Figma link
- Topic
- Platform
- Output format: static post or carousel

#### Platforms

- LinkedIn
- Instagram
- X

#### Outputs

- Platform-specific body copy
- Branded static image
- Infographic-style social creative
- Carousel slide set
- Downloadable output files

#### Product Behavior

- Load and store brand configuration locally
- Generate copy adapted to platform style
- Render output using fixed templates
- Include logo and brand styling in final output
- Save generated outputs locally for download

### Out of Scope for MVP

- Direct publishing to social platforms
- Scheduling
- Approval workflow
- Collaboration features
- Analytics
- Multi-brand support
- Video or reels generation
- Advanced editing interface
- Cloud storage
- Database-backed reporting or search

---

## 7. Product Principles

This version of the product should follow these principles:

1. **Keep it lightweight**  
   Avoid enterprise-grade complexity in the MVP.

2. **Prefer local storage over services**  
   Store configs, briefs, and outputs in local files and folders.

3. **Use templates instead of freeform design generation**  
   Templates reduce cost and improve consistency.

4. **Use AI for text and structured content planning, not uncontrolled design rendering**  
   Final output should be deterministic and easy to reproduce.

5. **Make outputs downloadable**  
   Users should be able to save generated files directly.

---

## 8. Functional Requirements

### 8.1 Brand Setup

The tool should support a one-brand local setup.

#### Inputs

- Figma link for brand guideline reference
- Optional local upload or manual entry of brand assets and settings

#### Brand Configuration to Store Locally

- Brand name
- Logo file
- Primary and secondary colors
- Preferred fonts
- Tone notes
- Template preferences

#### Storage Method

Brand configuration should be stored in a local repository using files such as:

- `brand.json`
- logo files
- local template files
- cached exported assets if needed

#### MVP Simplification

The system should not depend on deep automatic Figma interpretation. Instead:

- extract simple usable data where possible
- allow manual confirmation and edits
- save normalized brand rules locally for reuse

---

### 8.2 Brief Input

The user should be able to enter:

- Topic
- Platform
- Format:
  - static
  - carousel

Optional fields that are useful even in MVP:

- Key message
- Number of slides for carousel

---

### 8.3 Copy Generation

The tool should generate:

- Platform-specific body copy
- Image headline or short overlay copy
- Infographic support text
- Slide-by-slide text for carousels

#### Platform Adaptation

**LinkedIn**
- professional tone
- slightly longer body copy
- thought-leadership friendly structure

**Instagram**
- concise and visual-first language
- shorter, punchier image text

**X**
- shorter, sharper body copy
- minimal copy density on visual assets

---

### 8.4 Creative Generation

The tool should generate final creative outputs using fixed branded templates.

#### Supported Output Types

- Static branded post
- Infographic-style image
- Carousel slide series

#### Creative Requirements

Each generated asset should support:

- brand logo placement
- approved brand colors
- consistent typography rules
- readable text layout
- platform-appropriate dimensions

#### MVP Rendering Strategy

The system should use predefined templates rather than freeform AI-generated visual composition.

Reason:

- lower cost
- more predictable outputs
- easier local rendering
- better brand control

---

### 8.5 Downloadable Outputs

The user should be able to download:

- single PNG or JPG files for static posts
- ZIP file for carousel slide sets
- TXT file or plain text export for body copy

---

## 9. User Flows

### 9.1 Static Post Flow

1. User opens the tool
2. Tool loads local brand configuration
3. User enters topic
4. User selects platform
5. User selects static post
6. Tool generates:
   - body copy
   - branded image
7. User reviews output
8. User downloads the final files

### 9.2 Carousel Flow

1. User opens the tool
2. Tool loads local brand configuration
3. User enters topic
4. User selects platform
5. User selects carousel
6. Tool generates:
   - slide structure
   - slide copy
   - branded slide images
7. User reviews output
8. User downloads slide images or ZIP bundle

---

## 10. Non-Functional Requirements

### Cost

- Must run locally
- Must avoid unnecessary paid infrastructure
- Must rely on local repository/file storage for outputs and configs

### Performance

- Copy generation should be reasonably fast
- Rendering should complete in a usable timeframe on local hardware

### Maintainability

- Minimal number of services
- Easy to run locally
- Clear file-based storage structure

### Reliability

- Brand setup should persist locally between sessions
- Generated files should remain downloadable after creation

---

## 11. No-Database Storage Design

This MVP should not use SQLite, PostgreSQL, or any other database.

Instead, it should use a **local repository / filesystem-based structure**.

### Example Folder Structure

```text
/project-data
  /brand-config
    brand.json
    logo.png
    fonts.json
    colors.json
  /briefs
    brief-001.json
    brief-002.json
  /generated
    /brief-001
      caption.txt
      post.png
    /brief-002
      slide-1.png
      slide-2.png
      slide-3.png
      carousel.zip
  /templates
    static-template-01.html
    infographic-template-01.html
    carousel-template-01.html
```

### What Gets Stored Locally

#### Brand Config
- Brand settings and rules in JSON
- Logo and reusable assets
- Template mapping info

#### Briefs
- One JSON file per generation request
- Topic, platform, and output type metadata

#### Generated Outputs
- Captions as `.txt`
- Static images as `.png` or `.jpg`
- Carousel slides as image files
- Download bundle as `.zip`

This approach is appropriate for a small internal MVP and keeps cost and setup overhead low.

---

## 12. Technical Stack

### Frontend

**Next.js + TypeScript + Tailwind CSS**

Why:

- lightweight internal UI
- easy local hosting
- fast to build dashboard-style interfaces
- good support for preview/download workflows

### Backend

**FastAPI (Python)**

Why:

- simple local API layer
- strong support for AI orchestration
- easy file handling and export generation
- well suited for rendering and packaging workflows

### Storage

**Local filesystem / local repository**

Why:

- no cloud storage cost
- no database setup
- simplest possible persistence model for MVP

### AI Layer

Use one LLM for:

- body copy generation
- overlay text generation
- carousel slide planning
- structured text output for templates

Keep AI scope focused on text and content structure.

### Figma Integration

Use the **Figma API** only to retrieve basic brand information where useful.

Recommended approach:

- use Figma as a setup/reference source
- manually confirm or override parsed settings
- store final brand rules locally

### Rendering

**HTML/CSS templates + Playwright**

Why:

- deterministic layout rendering
- strong typography and spacing control
- reliable local image export
- lower cost than generative image pipelines

### Packaging

Use Python utilities to:

- write caption text files
- export image files
- create ZIP bundles for carousel outputs

### Hosting

Run locally using either:

- **Docker Compose**, or
- direct local startup scripts

Example:

- frontend on localhost
- backend on localhost
- local folder-based repository for data and outputs

---

## 13. Recommended Architecture

### Generation Flow

1. User opens tool
2. Tool loads local brand configuration from files
3. User enters topic, platform, and format
4. Backend sends prompt to LLM to generate:
   - body copy
   - overlay copy
   - slide text if needed
5. Template engine selects appropriate static or carousel layout
6. Rendering service creates final image files
7. Files are saved locally
8. User downloads outputs through the UI

### Architecture Principle

**AI for content, templates for execution**

This is the right approach because:

- it keeps costs low
- makes outputs more predictable
- reduces off-brand variations
- simplifies local hosting

---

## 14. MVP Templates

To keep the product simple, the MVP should use a small predefined set of templates.

### Static Templates

- Headline + brand footer
- Statistic/infographic card
- Title + short support text

### Carousel Templates

- Title slide
- Insight/content slide
- Summary/end slide

These templates should be reusable across platforms with dimension and spacing adjustments.

---

## 15. Risks and Tradeoffs

### Risk 1: Limited Figma Automation

Deep automated parsing of Figma files may be inconsistent.

**Mitigation:**  
Use a one-time manual brand setup confirmation and save results locally.

### Risk 2: Limited Creative Flexibility

Template-based output may feel less flexible than freeform design generation.

**Mitigation:**  
Start with a few strong templates and expand later only if needed.

### Risk 3: File-Based History Can Become Messy

As usage grows, folder-based storage may become harder to manage.

**Mitigation:**  
Use clear naming, metadata JSON files, and introduce SQLite only later if necessary.

---

## 16. Future Enhancements

Possible later additions after MVP:

- editable template controls
- saved generation history UI
- template selection by campaign type
- richer brand rule validation
- approval flow
- publishing integrations
- database-backed search and reporting

These should be deferred until the no-database MVP proves useful.

---

## 17. Final Recommendation

Build this as a **locally hosted, template-driven, AI-assisted branded content generator**.

For the first version:

- do not use a database
- do not use cloud storage
- do not use freeform AI image generation for final assets
- store everything in local folders and JSON files
- focus on fast generation and downloadable outputs

This is the most practical and lowest-cost version of the product for the current scope.
