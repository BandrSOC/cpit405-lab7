const endpoint = "https://api.unsplash.com/search/photos";

export function searchUrl(query) {
  const url = new URL(endpoint);
  url.search = new URLSearchParams({ query, per_page: "12" });
  return url;
}

function checkStatus(status) {
  if (status === 401) throw new Error("Unsplash rejected the Access Key. Check it under Connect to Unsplash.");
  if (status === 403 || status === 429) throw new Error("Unsplash denied the request. Check your app’s permissions and hourly request limit.");
  if (status < 200 || status >= 300) throw new Error("Unsplash returned HTTP " + status + ". Try again later.");
}

export function searchXHR(url, options) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.setRequestHeader("Authorization", options.headers.Authorization);
    xhr.responseType = "json";
    xhr.onload = () => {
      try {
        checkStatus(xhr.status);
        resolve(xhr.response);
      } catch (error) { reject(error); }
    };
    xhr.onerror = () => reject(new Error("Could not reach Unsplash. Check your connection."));
    xhr.onabort = () => reject(new Error("Request cancelled."));
    options.signal.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send();
  });
}

export function searchPromises(url, options) {
  return fetch(url, options).then(response => {
    checkStatus(response.status);
    return response.json();
  });
}

export async function searchAsync(url, options) {
  const response = await fetch(url, options);
  checkStatus(response.status);
  return await response.json();
}
