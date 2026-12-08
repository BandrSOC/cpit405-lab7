import { searchUrl, searchXHR, searchPromises, searchAsync } from "./requests.js";

const methods = {
  xhr: { label: "XHR", search: searchXHR },
  promise: { label: "Fetch with promises", search: searchPromises },
  async: { label: "Fetch with async/await", search: searchAsync }
};
const gallery = document.querySelector("#gallery");
const title = document.querySelector("#gallery-title");
const status = document.querySelector("#status");
const keyField = document.querySelector("#key");
const queryField = document.querySelector("#query");
const connection = document.querySelector("#connection");
let activeRequest;

// This opening collection is independent of the live API search.
const featured = [
  ["1758636697693-cca76eb772d7", "57HtBkbQo7g", "hisham_zayadneh", "Birds above mosque minarets at sunset"],
  ["1713239060784-e6ed820a0715", "EWtprB5HAL0", "fromtinyisles", "The Kaaba framed by an archway"],
  ["1693590614566-1d3ea9ef32f7", "ceNCWYqL8DY", "itssamriz", "Pilgrims in the courtyard of Masjid al-Haram"],
  ["1627728734379-a5f8c099763e", "6Aa4EeZTdqw", "hello_untung", "The Kaaba and the Makkah Clock Tower"]
].map(([image, id, handle, alt]) => ({
  urls: { small: "https://images.unsplash.com/photo-" + image + "?auto=format&fit=crop&w=600&q=80&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" },
  alt_description: alt, links: { html: "https://unsplash.com/photos/" + id },
  user: { name: "@" + handle, links: { html: "https://unsplash.com/@" + handle } }
}));

function creditLink(url, text) {
  const link = document.createElement("a");
  const destination = new URL(url);
  destination.searchParams.set("utm_source", "cpit405_lab7");
  destination.searchParams.set("utm_medium", "referral");
  link.href = destination.href;
  link.textContent = text;
  return link;
}

function showPhotos(photos) {
  const fragment = document.createDocumentFragment();
  for (const photo of photos) {
    const figure = document.createElement("figure");
    const pictureLink = creditLink(photo.links.html, "");
    const img = document.createElement("img");
    img.src = photo.urls.small;
    img.alt = photo.alt_description || photo.description || "Photo by " + photo.user.name;
    img.loading = "lazy";
    pictureLink.append(img);
    const caption = document.createElement("figcaption");
    caption.append(creditLink(photo.user.links.html, photo.user.name), " on ", creditLink("https://unsplash.com/", "Unsplash"));
    figure.append(pictureLink, caption);
    fragment.append(figure);
  }
  gallery.replaceChildren(fragment);
}

document.querySelector("#search").addEventListener("submit", async event => {
  event.preventDefault();
  activeRequest?.abort();
  activeRequest = null;
  gallery.removeAttribute("aria-busy");
  const query = queryField.value.trim();
  if (!query) {
    status.textContent = "Enter a search term.";
    queryField.focus();
    return;
  }
  const key = keyField.value.trim();
  if (!key) {
    connection.open = true;
    status.textContent = "Enter your Unsplash Access Key, then choose a search method.";
    keyField.focus();
    return;
  }
  connection.open = false;
  const method = methods[event.submitter?.value || "xhr"];
  const controller = new AbortController();
  activeRequest = controller;
  const timeout = setTimeout(() => controller.abort(), 20000);
  title.textContent = "Results for “" + query + "”";
  status.textContent = "Searching Unsplash using " + method.label + "…";
  gallery.replaceChildren();
  gallery.setAttribute("aria-busy", "true");
  try {
    const result = await method.search(searchUrl(query), {
      headers: { Authorization: "Client-ID " + key }, signal: controller.signal
    });
    if (activeRequest !== controller) return;
    if (!Array.isArray(result?.results)) throw new Error("Unsplash returned an unexpected response.");
    showPhotos(result.results);
    status.textContent = result.results.length
      ? "Showing " + result.results.length + " of " + result.total.toLocaleString() + " photos · " + method.label
      : "No photos found. Try another search term.";
  } catch (error) {
    if (activeRequest !== controller) return;
    status.textContent = controller.signal.aborted ? "The search timed out. Try again." : error.message;
  } finally {
    clearTimeout(timeout);
    if (activeRequest === controller) {
      gallery.removeAttribute("aria-busy");
      activeRequest = null;
    }
  }
});

showPhotos(featured);
