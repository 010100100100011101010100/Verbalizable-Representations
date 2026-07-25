import React from 'react';
import { ExternalLink, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-8 px-6 text-slate-400 text-xs mt-16">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left Section: Paper Information */}
        <div className="space-y-1 text-center md:text-left">
          <p className="font-semibold text-slate-300">
            Verbalizable Representations Form a Global Workspace in Language Models
          </p>
          <p className="text-slate-400 text-[11px]">
            Authored by Wes Gurnee, Nicholas Sofroniew, Jack Lindsey et al. (Anthropic Research, July 2026)
          </p>
        </div>

        {/* Center: Interactive Textbook Designation */}
        <div className="flex items-center space-x-1.5 text-slate-400">
          <span>Built with</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          <span>for Mechanistic Interpretability & Alignment Research</span>
        </div>

        {/* Right Section: External Links */}
        <div className="flex items-center space-x-4">
          <a
            href="https://arxiv.org/pdf/2607.15495"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 hover:text-amber-400 transition-colors"
          >
            <span>ArXiv Paper</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://www.anthropic.com/research"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 hover:text-amber-400 transition-colors"
          >
            <span>Anthropic Research</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </footer>
  );
};
