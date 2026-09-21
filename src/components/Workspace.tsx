"use client";
import React, { useState, useEffect, useRef, ReactNode } from 'react';

interface Project {
  id: number | string;
  title: string;
  description: string;
  tech_stack: string;
  github_url: string;
}

interface PortfolioProps {
  projectsData: Project[];
}

// 1. FLYTTET HERUD: Nu genindlæses den ikke, hver gang maskinen skriver et bogstav
function RevealOnScroll({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-1000 ease-out transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      }`}
    >
      {children}
    </div>
  );
}

// 2. DIN HOVEDKOMPONENT STARTER HER
export default function Workspace({ projectsData }: PortfolioProps) {
  // Typewriter Effect State
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  
  const phrases = [
    'scale and perform.', 
    'run natively on ZimaOS.', 
    'are built with Next.js.', 
    'live in Docker containers.'
  ];

  useEffect(() => {
    const i = loopNum % phrases.length;
    const fullText = phrases[i];
    const typingSpeed = isDeleting ? 40 : 100;

    const handleTyping = () => {
      setText(isDeleting 
        ? fullText.substring(0, text.length - 1) 
        : fullText.substring(0, text.length + 1)
      );

      if (!isDeleting && text === fullText) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else if (isDeleting && text === '') {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, loopNum, phrases]);

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(30,58,138,0.3),rgba(255,255,255,0))] text-slate-300 font-sans selection:bg-blue-500/30">
      
      {/* NAVIGATION BAR */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="text-white font-bold text-xl tracking-tight">
            Hessellund<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">.dev</span>
          </span>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex space-x-8 text-sm font-medium mr-4">
              <a href="#about" className="hover:text-blue-400 transition-colors">About</a>
              <a href="#projects" className="hover:text-blue-400 transition-colors">Projects</a>
              <a href="#contact" className="hover:text-blue-400 transition-colors">Contact</a>
            </div>
            
            {/* Live Server Status Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-950/30 border border-emerald-900/50 rounded-full cursor-help" title="Served directly from my ZimaOS homelab">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs text-emerald-400 font-mono tracking-wide">ZimaOS: Online</span>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header id="about" className="max-w-6xl mx-auto px-6 py-32 md:py-40 relative">
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
        
        <h1 className="text-4xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-tight min-h-[160px] md:min-h-[160px]">
          Building systems that <br className="hidden md:block" /> 
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400">
            {text}
          </span>
          <span className="animate-pulse text-blue-400 font-light">|</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl leading-relaxed mb-10">
          I am a Software Engineer focused on full-stack development, self-hosted architectures, and cloud infrastructure. If it involves code, containers, or clean UI, I'm building it.
        </p>
        
        <div className="flex flex-wrap gap-4">
          <a href="#projects" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-8 rounded-full transition-all shadow-lg shadow-blue-900/50 hover:shadow-blue-900/80 hover:-translate-y-1">
            View My Work
          </a>
          <a 
            href="https://github.com/Math289s" 
            target="_blank" 
            rel="noreferrer" 
            className="flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-white font-semibold py-3 px-6 rounded-full transition-all border border-slate-700 hover:border-slate-500 hover:-translate-y-1"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
            </svg>
            GitHub
          </a>
          <a 
            href="#contact" 
            className="bg-slate-800/50 hover:bg-slate-800 text-white font-semibold py-3 px-8 rounded-full transition-all border border-slate-700 hover:border-slate-600 hover:-translate-y-1"
          >
            Get in Touch
          </a>
        </div>
      </header>

      {/* PROJECTS SECTION */}
      <main id="projects" className="max-w-6xl mx-auto px-6 py-20 relative">
        <RevealOnScroll>
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-12 tracking-tight flex items-center gap-4">
            <span className="w-8 h-[2px] bg-blue-500 rounded-full"></span>
            Featured Projects
          </h2>
        </RevealOnScroll>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projectsData.map((project) => (
            <div 
              key={project.id} 
              className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-3xl p-8 hover:border-blue-500/50 hover:bg-slate-800/80 transition-all duration-500 flex flex-col group relative overflow-hidden hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-900/20"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-blue-400 transition-colors">
                {project.title}
              </h3>
              
              <p className="text-slate-400 mb-8 leading-relaxed flex-grow text-base">
                {project.description}
              </p>
              
              <div className="flex flex-wrap gap-2 mb-8">
                {Array.isArray(project.tech_stack) 
                  ? project.tech_stack.map((tech) => (
                      <span key={tech} className="bg-slate-950 border border-slate-800 text-cyan-400 text-xs px-4 py-1.5 rounded-full font-medium tracking-wide shadow-inner">
                        {tech}
                      </span>
                    ))
                  : project.tech_stack?.split(',').map((tech) => (
                      <span key={tech} className="bg-slate-950 border border-slate-800 text-cyan-400 text-xs px-4 py-1.5 rounded-full font-medium tracking-wide shadow-inner">
                        {tech.trim()}
                      </span>
                    ))
                }
              </div>

              {project.github_url && (
                <div>
                  <a 
                    href={project.github_url} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="inline-flex items-center text-sm font-semibold text-white bg-blue-600/10 hover:bg-blue-600 border border-blue-600/50 hover:border-blue-600 px-6 py-2.5 rounded-full transition-all duration-300"
                  >
                    View Source Code ↗
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* DEDICATED CONTACT SECTION */}
      <section id="contact" className="max-w-4xl mx-auto px-6 py-32 text-center">
        <RevealOnScroll>
          <h2 className="text-4xl font-bold text-white mb-6 tracking-tight">Let's build something together.</h2>
          <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Whether you have a question, a project idea, or just want to connect over homelabs and code, my inbox is always open.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <a 
              href="mailto:hello@hessellund.dk" 
              className="w-full sm:w-auto bg-white text-slate-950 font-bold py-4 px-8 rounded-full hover:bg-blue-50 transition-colors shadow-lg hover:scale-105 transform duration-200 inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67l-8.928 5.493a3 3 0 01-3.144 0L1.5 8.67z"/>
                <path d="M22.5 6.908V6.75a3 3 0 00-3-3h-15a3 3 0 00-3 3v.158l9.714 5.978a1.5 1.5 0 001.572 0L22.5 6.908z"/>
              </svg>
              Say Hello
            </a>
            
            <a 
              href="https://github.com/Math289s" 
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto bg-slate-900 border border-slate-700 text-white font-bold py-4 px-8 rounded-full hover:bg-slate-800 hover:border-slate-500 transition-all hover:scale-105 transform duration-200 inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              GitHub
            </a>

            <a 
              href="https://www.linkedin.com/in/mathias-hessellund-bb464a189/" 
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto bg-[#0A66C2]/10 border border-[#0A66C2]/40 hover:bg-[#0A66C2] text-white font-bold py-4 px-8 rounded-full transition-all hover:scale-105 transform duration-200 inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
              </svg>
              LinkedIn
            </a>
          </div>
        </RevealOnScroll>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/50 mt-10 py-8 text-center text-slate-600 text-sm bg-slate-950">
        <p>© {new Date().getFullYear()} Mathias Hessellund. Built with Next.js, Tailwind, and Directus.</p>
      </footer>
    </div>
  );
}