import React from "react";
import type { AIModelId } from "@/types";

export function AIModelLogo({
  modelId,
  size = 24,
  className = "",
}: {
  modelId: AIModelId;
  size?: number;
  className?: string;
}) {
  switch (modelId) {
    case "chatgpt":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-label="ChatGPT logo"
        >
          <path
            d="M21.2 10.2a5.2 5.2 0 0 0-.45-4.3A5.3 5.3 0 0 0 15 3.35a5.3 5.3 0 0 0-8.95 1.85A5.3 5.3 0 0 0 2.5 7.8a5.25 5.25 0 0 0 .65 6.18 5.2 5.2 0 0 0 .45 4.3A5.3 5.3 0 0 0 9.35 20.8a5.3 5.3 0 0 0 8.95-1.85 5.3 5.3 0 0 0 3.55-2.6 5.25 5.25 0 0 0-.65-6.15Z"
            stroke="#10B981"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3" stroke="#34D399" strokeWidth="1.5" />
          <path d="M12 5v4M12 15v4M6 8.5l3.5 2M14.5 13.5l3.5 2M18 8.5l-3.5 2M9.5 13.5l-3.5 2" stroke="#10B981" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "gemini":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-label="Google Gemini logo"
        >
          <defs>
            <linearGradient id="gemGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60A5FA" />
              <stop offset="0.55" stopColor="#3B82F6" />
              <stop offset="1" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <path
            d="M12 2C12.8 7.6 16.4 11.2 22 12C16.4 12.8 12.8 16.4 12 22C11.2 16.4 7.6 12.8 2 12C7.6 11.2 11.2 7.6 12 2Z"
            fill="url(#gemGrad)"
          />
        </svg>
      );
    case "claude":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-label="Claude logo"
        >
          <g stroke="#F59E0B" strokeWidth="2.1" strokeLinecap="round">
            <path d="M12 3.2V8.2" />
            <path d="M12 15.8V20.8" />
            <path d="M3.8 12H8.4" />
            <path d="M15.6 12H20.2" />
            <path d="M6.1 6.1L9.3 9.3" />
            <path d="M14.7 14.7L17.9 17.9" />
            <path d="M17.9 6.1L14.7 9.3" />
            <path d="M9.3 14.7L6.1 17.9" />
          </g>
          <circle cx="12" cy="12" r="2.2" fill="#FBBF24" />
        </svg>
      );
    case "deepseek":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-label="DeepSeek logo"
        >
          <path
            d="M4 13.8C4 9.5 7.4 6 12 6C15.8 6 18.7 8 20.4 10.6C19.3 10.2 18.1 10.5 17.2 11.3C16.2 12.2 15 12.8 13.5 12.8C12 12.8 10.8 12 10 11C9.8 12.7 10.8 14.4 12.7 15.1C14.7 15.8 17.4 15.1 19.6 13.6C18.5 16.8 15.6 18.8 11.8 18.8C7.2 18.8 4 16.6 4 13.8Z"
            fill="#6366F1"
            fillOpacity="0.88"
            stroke="#818CF8"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="8.6" cy="10.8" r="1.1" fill="#E0E7FF" />
        </svg>
      );
    case "grok":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-label="Grok logo"
        >
          <circle cx="12" cy="12" r="8.5" stroke="#CBD5E1" strokeWidth="1.7" strokeOpacity="0.7" />
          <path
            d="M6.8 17.2L17.2 6.8"
            stroke="#F8FAFC"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "meta":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          aria-label="Meta AI logo"
        >
          <defs>
            <linearGradient id="metaGrad" x1="2" y1="8" x2="22" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3B82F6" />
              <stop offset="1" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <path
            d="M6.8 16.5C4.5 16.5 3 14.7 3 12C3 9.2 4.7 7.5 6.9 7.5C9.4 7.5 10.9 10 12 12C13.1 14 14.6 16.5 17.1 16.5C19.3 16.5 21 14.8 21 12C21 9.3 19.5 7.5 17.2 7.5C14.7 7.5 13.1 10 12 12C10.9 14 9.3 16.5 6.8 16.5Z"
            stroke="url(#metaGrad)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
