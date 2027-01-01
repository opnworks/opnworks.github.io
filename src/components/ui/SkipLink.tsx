import type { SkipLinkTarget } from "../../domain/navigation.ts";
import { Link } from "../common/index.ts";

export interface SkipLinkProps {
  readonly target: SkipLinkTarget;
}

export default function SkipLink({ target }: SkipLinkProps) {
  return (
    <Link className="skip-link" href={target.href}>
      {target.label}
    </Link>
  );
}
