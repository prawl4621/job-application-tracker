import {ready,readJSON} from "../service";
import {guestRequest} from "./guest";
const pages = import.meta.env.VITE_API_ORIGIN
const base = import.meta.env.DEV ? "http://localhost:5000/api" : (pages || "") + "/api";

export async function request(path, method = "GET", body, retried = false) {
  const token = localStorage.getItem("applyflow.token");
  if (pages && !token && path.startsWith("/applications")) return guestRequest(path,method,body);
  if (pages && method!=="GET") await ready("/healthz");
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: JSON.stringify(body),
  };
  const response = pages && method==="GET" ? await readJSON("/api"+path, options) : await fetch(base+path,{...options,signal:AbortSignal.timeout(25000)});
  const data = await response.json().catch(() => null);
  if (
    path.startsWith("/applications") &&
    [401, 422].includes(response.status)
  ) {
    localStorage.removeItem("applyflow.token");
    if (
      localStorage.getItem("applyflow.workspace") === "Demo workspace" &&
      method === "GET" &&
      !retried
    ) {
      await signIn();
      return request("/applications", "GET", undefined, true);
    }
    location.replace(pages ? "#/login?expired" : "/login?expired");
    throw Error("Session expired");
  }
  if (!response.ok || !data)
    throw Error(
      data?.error || "Could not complete the request. Please try again.",
    );
  return data;
}

export async function signIn(email, password) {
  const data = email
    ? await request("/login", "POST", { email, password })
    : await request("/guest", "POST");
  localStorage.setItem("applyflow.token", data.access_token);
  localStorage.setItem("applyflow.workspace", email || "Demo workspace");
}

let loading;
export function loadWorkspace() {
  if (!loading)
    loading = (async () => {
      if (!localStorage.getItem("applyflow.token")) {
        if (pages) localStorage.setItem("applyflow.workspace","Demo workspace");
        else await signIn();
      }
      return request("/applications");
    })().finally(() => {
      loading = null;
    });
  return loading;
}
