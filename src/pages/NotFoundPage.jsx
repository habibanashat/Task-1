import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="page not-found-page">
      <div className="not-found-card">
        <span className="not-found-icon">
          <Compass size={28} />
        </span>
        <p className="page-eyebrow">Error 404</p>
        <h1>This page isn’t on the board</h1>
        <p>
          The page you’re looking for may have moved, or the link may be out of
          date. Head back to your workspace and keep things moving.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={15} />
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
