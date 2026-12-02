"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";

export function PropertyDescription({ description }: { description: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`property-description${expanded ? " is-expanded" : ""}`}>
      <p>{description}</p>
      {description.length > 260 && (
        <motion.button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}>
          {expanded ? "Read Less" : "Read More"}
          <ChevronDown size={17} aria-hidden="true" />
        </motion.button>
      )}
    </div>
  );
}
