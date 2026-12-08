const endpoint = "https://script.google.com/macros/s/AKfycbyn0BPsnC31GTotKTzPGkmaDeLhUVlblJY_b1MC3PhHy26km6c5SnurfPgTk7TI8JMz/exec";

export function searchUrl(query) {
  const url = new URL(endpoint);
  url.searchParams.set("query", query);
  return url;
}

function checkStatus(status) {
  if (status === 403 || status === 429) throw new Error("Search is temporarily unavailable. Please try again later.");
  if (status < 200 || status >= 300) throw new Error("Unsplash returned HTTP " + status + ". Try again later.");
}

export function searchXHR(url, options) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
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
