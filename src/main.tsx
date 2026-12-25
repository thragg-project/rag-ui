import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { Appearance } from "./lib/locale";
import { handleAuthError } from "./lib/session";
import "./styles.css";

const root = createRoot(document.getElementById("root")!);

function onError(error: Error) {
  handleAuthError(error, (signIn) => {
    client.clear();
    root.render(<a href={signIn}>{navigator.language.startsWith("ru") ? "Войти снова" : "Sign in again"}</a>);
  });
}

const client = new QueryClient({
  queryCache: new QueryCache({ onError }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: { staleTime: 30_000, retry: false, refetchOnWindowFocus: true },
    mutations: { retry: false, gcTime: 0 },
  },
});

root.render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <Appearance>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Appearance>
    </QueryClientProvider>
  </StrictMode>,
);
