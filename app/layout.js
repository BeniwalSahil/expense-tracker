import "./globals.css";

export const metadata = {
    title: "Spendly · Personal Finance",
    description: "A clear, simple dashboard for tracking your expenses.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
