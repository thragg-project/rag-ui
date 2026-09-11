import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Refine } from "@refinedev/core";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { dataProvider } from "./providers/data-provider";
import "./styles.css";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Refine
          dataProvider={dataProvider}
          resources={[
            {
              name: "projects",
              list: "/projects",
              create: "/projects/create",
              show: "/projects/:id",
            },
            {
              name: "datasources",
              list: "/datasources",
              create: "/datasources/create",
              show: "/datasources/:id",
            },
            {
              name: "storages",
              list: "/storages",
              create: "/storages/create",
              show: "/storages/:id",
            },
          ]}
        >
          <App />
        </Refine>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
