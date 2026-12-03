import { getChangelog } from "@/lib/changelog";

export async function getStaticProps() {
  return { props: { changelog: await getChangelog() }, revalidate: 300 };
}

/* Home is the desktop, which _app keeps mounted under every app
   (components/layout/Desktop.tsx). Nothing opens over it here. */
export default function Home() {
  return null;
}
