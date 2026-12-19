import { afterEach, describe, expect, it, vi } from "vitest";
import arabicFont from "@/assets/etuc-arabic-font.ttf.asset.json";
import leaveTemplate from "@/assets/attestation-conge-officielle.pdf.asset.json";
import { loadDocumentFont, loadOfficialDocumentAssets } from "@/lib/document-assets.server";

const expectedOrigin = "https://chlef-transit-companion.lovable.app";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Official document asset loading", () => {
  it("fetches the leave template and font only from the fixed application origin", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () =>
      new Response(new Uint8Array([1, 2, 3]).buffer),
    );
    vi.stubGlobal("fetch", fetchMock);

    const assets = await loadOfficialDocumentAssets("leave");

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const urls = fetchMock.mock.calls.map(([input]) => {
      expect(input).toBeInstanceOf(URL);
      return input as URL;
    });
    expect(urls.map((url) => url.origin)).toEqual([expectedOrigin, expectedOrigin]);
    expect(urls.map((url) => url.pathname)).toEqual([
      leaveTemplate.url,
      arabicFont.url,
    ]);
    expect(assets.templateBytes).toEqual(new Uint8Array([1, 2, 3]));
    expect(assets.fontBytes).toEqual(new Uint8Array([1, 2, 3]));
  });

  it("fetches the salary document font from the same fixed origin", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () =>
      new Response(new Uint8Array([4, 5, 6]).buffer),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadDocumentFont()).resolves.toEqual(new Uint8Array([4, 5, 6]));

    expect(fetchMock).toHaveBeenCalledOnce();
    const input = fetchMock.mock.calls[0]?.[0];
    expect(input).toBeInstanceOf(URL);
    expect((input as URL).origin).toBe(expectedOrigin);
    expect((input as URL).pathname).toBe(arabicFont.url);
  });
});
