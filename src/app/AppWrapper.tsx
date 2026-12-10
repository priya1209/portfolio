'use client'
import { HeroUIProvider } from "@heroui/react"
import { MotionConfig } from "framer-motion"

// reducedMotion="user": every Framer animation on the site drops its movement
// for visitors who ask their OS for reduced motion.
const AppWrapper = ({ children }: { children: React.ReactNode }) => {
    return (
        <HeroUIProvider>
            <MotionConfig reducedMotion="user">
                {children}
            </MotionConfig>
        </HeroUIProvider>
    );
}

export default AppWrapper;
