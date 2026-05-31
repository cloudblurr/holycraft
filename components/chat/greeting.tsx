import { motion } from "framer-motion";
import Image from "next/image";

export const Greeting = () => {
  return (
    <div className="flex flex-col items-center px-4" key="overview">
      <motion.div
        animate={{ opacity: 1, scale: 1 }}
        className="mb-5 relative size-16 overflow-hidden rounded-2xl border border-[oklch(0.65_0.18_45_/_0.3)]"
        initial={{ opacity: 0, scale: 0.85 }}
        style={{
          boxShadow: "0 0 24px oklch(0.65 0.18 45 / 0.2)",
        }}
        transition={{ delay: 0.2, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      >
        <Image
          alt="HolyCraft"
          fill
          priority
          src="/logo.jpg"
          style={{ objectFit: "cover" }}
        />
      </motion.div>

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="text-center font-bold text-2xl tracking-tight text-foreground md:text-3xl"
        initial={{ opacity: 0, y: 10 }}
        transition={{ delay: 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        Begin a Story Arc
      </motion.div>
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="mt-2 text-center text-muted-foreground/80 text-sm"
        initial={{ opacity: 0, y: 10 }}
        transition={{ delay: 0.5, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        Roleplay with Jesus of Nazareth. Each conversation is a new chapter.
      </motion.div>
    </div>
  );
};
