// Just the part of jsdom that src/lib/berisalam-content.ts uses (Payload's HTML -> rich text converter).
declare module 'jsdom' {
  export class JSDOM {
    constructor(html?: string)
    window: { document: Document }
  }
}
