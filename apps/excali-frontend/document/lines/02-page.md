# app/page.tsx

[Study index](../README.md) · [Previous](01-layout.md) · [Next](03-globals.md) · [Open source](../../app/page.tsx)

### Lines 1–2

The Image import is unused and accounts for the lint warning.

~~~text
  1 | import Image from "next/image";
  2 |
~~~

### Lines 3–9

Home renders the placeholder at /. Open /canvas/study to run the editor. Next chooses that page by folder name.

~~~text
  3 | export default function Home() {
  4 |   return (
  5 |     <div className="flex flex-col items-center justify-center h-screen">
  6 |       hii
  7 |     </div>
  8 |   );
  9 | }
~~~

[Study index](../README.md) · [Previous](01-layout.md) · [Next](03-globals.md)
