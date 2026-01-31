import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Fake News Detector",
    description: "Detect fake news using our advanced AI-powered algorithms.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased min-h-screen flex flex-col">
                {children}
            </body>
        </html>
    );
}
