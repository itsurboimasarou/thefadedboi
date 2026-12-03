import { useState } from "react";
import type { Like } from "@/lib/types";

export default function Favourites({ likes }: { likes: Like[] }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="like-bubbles">
        {likes.map((like, i) => (
          <button
            key={like.label}
            type="button"
            className="like-bubble"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
          >
            {like.label}
          </button>
        ))}
      </div>
      {likes[active] && (
        <p className="like-detail" key={active}>
          {likes[active].text}
        </p>
      )}
    </div>
  );
}
