import { Link } from "react-router";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Lede, PageTitle } from "~/components/section";

export function meta() {
  return [{ title: "Page not found · Pitu" }, { name: "robots", content: "noindex" }];
}

export default function NotFound() {
  return (
    <>
      <Header />
      <main
        id="main"
        className="wrap min-h-[62vh] pt-[calc(clamp(64px,11vw,140px)+10px)] pb-[clamp(64px,11vw,140px)]"
      >
        <PageTitle>No page has this address</PageTitle>
        <Lede className="mt-4.5">
          It may have moved with its document. The list of documents is the best place to look.
        </Lede>
        <div className="actions mt-7.5">
          <Link className="button primary" to="/docs">
            All documents
          </Link>
          <Link className="button" to="/">
            Front page
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
