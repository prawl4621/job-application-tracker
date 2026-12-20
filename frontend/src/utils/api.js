const base = import.meta.env.DEV ? "http://localhost:5000/api" : "/api";

export async function request(path, method = "GET", body, retried = false) {
  const token = localStorage.getItem("token");
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (
    path.startsWith("/applications") &&
    [401, 422].includes(response.status)
  ) {
    localStorage.removeItem("token");
    if (
      localStorage.getItem("workspace") === "Demo workspace" &&
      method === "GET" &&
      !retried
    ) {
      await signIn();
      return request("/applications", "GET", undefined, true);
    }
    location.replace("/login?expired");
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
  localStorage.setItem("token", data.access_token);
  localStorage.setItem("workspace", email || "Demo workspace");
}

let loading;
export function loadWorkspace() {
  if (!loading)
    loading = (async () => {
      if (!localStorage.getItem("token")) await signIn();
      return request("/applications");
    })().finally(() => {
      loading = null;
    });
  return loading;
}
