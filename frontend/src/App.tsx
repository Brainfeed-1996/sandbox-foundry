import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Theme } from "@radix-ui/themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Dashboard from "./pages/Dashboard";
import Playground from "./pages/Playground";
import Navigation from "./components/Navigation";
import { Toaster } from "@radix-ui/react-toast";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Theme appearance="dark" accentColor="cyan" radius="medium">
        <Router>
          <div className="min-h-screen bg-slate-950 text-slate-100">
            <Navigation />
            <main className="container mx-auto px-4 py-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/playground" element={<Playground />} />
              </Routes>
            </main>
            <Toaster />
          </div>
        </Router>
      </Theme>
    </QueryClientProvider>
  );
}