import { fact, system } from "~/data/compare";
import "./rig.css";

/** How the test is built: one server, its two processors, and what runs on each. */
export function Rig() {
  return (
    <figure className="rig">
      <figcaption>
        <strong>One shared server</strong>
        <span>{system()}</span>
        <span>{fact("Processors")} processors</span>
        <span>{fact("Memory")} memory</span>
      </figcaption>
      <ol>
        <li>
          <strong>Test program</strong>
          <span>Processor 2</span>
        </li>
        <li className="rig-link">
          <span>HTTPS</span>
        </li>
        <li className="rig-server">
          <strong>Web server</strong>
          <span>Processor 1</span>
          <small>Pitu, nginx, Apache or Caddy</small>
        </li>
        <li className="rig-link">
          <span>HTTP</span>
        </li>
        <li>
          <strong>Application</strong>
          <span>Processor 2</span>
        </li>
      </ol>
    </figure>
  );
}
