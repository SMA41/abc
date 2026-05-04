import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check for saved theme preference or system preference
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    
    if (newTheme) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 hover:bg-secondary rounded-lg transition-all duration-300 relative overflow-hidden group"
      aria-label="Toggle theme"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <div className="relative w-5 h-5">
        {/* Sun icon */}
        <Sun 
          className={`w-5 h-5 absolute inset-0 transition-all duration-500 ${
            isDark 
              ? "rotate-90 opacity-0 scale-0" 
              : "rotate-0 opacity-100 scale-100"
          }`} 
        />
        {/* Moon icon */}
        <Moon 
          className={`w-5 h-5 absolute inset-0 transition-all duration-500 ${
            isDark 
              ? "rotate-0 opacity-100 scale-100" 
              : "-rotate-90 opacity-0 scale-0"
          }`} 
        />
      </div>
      
      {/* Ripple effect */}
      <span className="absolute inset-0 bg-primary/10 rounded-lg scale-0 group-active:scale-100 transition-transform duration-300" />
    </button>
  );
}
