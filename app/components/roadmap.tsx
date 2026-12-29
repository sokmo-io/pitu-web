import { Link } from "react-router";
import project from "~/generated/project.json";
import { Icon } from "./icons";

export function Roadmap() {
  return (
    <ol className="roadmap">
      {project.phases.map(({ number, title, goal, hash, items }) => (
        <li key={number}>
          <Link to={"/docs/roadmap" + hash}>
            <strong>{title}</strong>
            <span>{goal}</span>
            <span className="roadmap-done">
              {items.filter(Boolean).length} of {items.length} done
            </span>
            <Icon name="chevron" size={17} />
          </Link>
        </li>
      ))}
    </ol>
  );
}
