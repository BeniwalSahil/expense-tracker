"use client";

export default function GlobalError({ reset }) {
    return <main className="error-page"><div className="error-page-card"><div className="error-page-icon">!</div><p className="eyebrow">SOMETHING WENT WRONG</p><h1>We couldn’t load this page</h1><p>Please try again. Your saved expenses are safe.</p><button className="primary-button" onClick={() => reset()}>Try again</button></div></main>;
}
