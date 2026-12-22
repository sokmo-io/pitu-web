import { Link } from "react-router";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import "./home.css";

export function meta() {
  return [{ title: "Page not found · Pitu" }, { name: "robots", content: "noindex" }];
}

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="home wrap missing">
        <p className="mono quiet">404</p>
        <h1>No page has this address</h1>
        <p className="lede">It may have moved with its document. The list of documents is the best place to look.</p>
        <div className="actions">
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
