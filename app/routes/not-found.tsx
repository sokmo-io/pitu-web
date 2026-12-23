import { Link } from "react-router";
import { Footer } from "~/components/footer";
import { Header } from "~/components/header";
import { Icon } from "~/components/icons";
import "./home.css";
import "./not-found.css";

export function meta() {
  return [{ title: "Page not found · Pitu" }, { name: "robots", content: "noindex" }];
}

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="home wrap missing">
        <div className="missing-path" aria-hidden="true">
          <span>Your request</span>
          <i />
          <span className="missing-site">pitu.sokmo.io</span>
          <i className="ends" />
          <span className="missing-answer">
            <Icon name="cross" size={17} /> 404
          </span>
        </div>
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
