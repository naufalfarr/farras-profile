const buildConfig = () => {
  const name = process.env.NEXT_PUBLIC_BLOG_DISPLAY_NAME || "Naufal Farras";
  const copyright =
    process.env.NEXT_PUBLIC_BLOG_COPYRIGHT || "Naufal Farras Trikusuma";
  const fullName = copyright;
  const defaultTitle =
    process.env.NEXT_DEFAULT_METADATA_DEFAULT_TITLE || fullName;
  const defaultDescription =
    process.env.NEXT_PUBLIC_BLOG_DESCRIPTION ||
    "Personal website and writing of Naufal Farras Trikusuma, a software engineer in Jakarta working on backend services, digital identity systems, and software architecture.";
  const defaultBaseUrl =
    process.env.NODE_ENV === "production"
      ? "https://naufalfarras.xyz"
      : "http://localhost:8080";
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || defaultBaseUrl).replace(
    /\/+$/,
    ""
  );

  return {
    baseUrl,
    blog: {
      name,
      fullName,
      copyright,
      metadata: {
        title: {
          default: defaultTitle,
          template: `%s | ${fullName}`,
        },
        description: defaultDescription,
      },
    },
    ogImageSecret:
      process.env.OG_IMAGE_SECRET ||
      "secret_used_for_signing_and_verifying_the_og_image_url",
  };
};

export const config = buildConfig();
