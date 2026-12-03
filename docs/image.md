# Portal image

CI builds the React portal once, serves it through unprivileged Nginx on port 8080, checks a deep link and the same-origin API proxy, and publishes the tested image by digest on main. Set REPORTING_API_ORIGIN to the internal API origin without a trailing slash. Mount public Entra settings at /usr/share/nginx/html/config.json. See the README for the required fields.
