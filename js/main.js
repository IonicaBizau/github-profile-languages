(function (doc) {

    var qs = doc.querySelector.bind(doc);
    function qsa(selector) {
        return [].slice.call(doc.querySelectorAll(selector));
    }


    if (location.search) {
        localStorage.removeItem('exc')

        let search = location.search;
        search = search[0] === '?' ? search.substr(1) : search;
        search = search.split('&');

        let params = [];

        search.forEach(param => {
            let obj = param.split('=')
            obj = {
                p: obj[0],
                v: obj[1]
            }
            params.push(obj)
        });

        params.forEach(e => {
            if (e.p === 'exclude') {
                localStorage.setItem('exc', e.v)
            }
        });
    }


    if (!Element.prototype.closest) {
        /**
         * Shim for Element.closest
         *
         * Goes up in the DOM tree for the context element and
         * finds elements matching a passed selector.
         *
         * @param {string} selector
         * @returns {Element|null}
         */
        Element.prototype.closest = function (selector) {
            var currentElement = this;
            while (this.parentNode !== null) {
                var currentParent = currentElement.parentNode;
                if (currentParent === null) {
                    return null;
                }
                if (currentParent.querySelector(selector) === currentElement) {
                    return currentElement;
                }

                currentElement = this.parentNode;
            }
        };
    }

    function clearChildren(element) {
        while (element.firstChild) {
            element.removeChild(element.firstChild);
        }
    }

    window.addEventListener("load", function () {

        //Elements
        var iframe = qs("#graph")
            , input = qs(".form-elm")
            , username = qs(".username")
            , embed = qs(".embed textarea")
            , twitter = qs(".popup a.twitter")
            , facebook = qs(".popup a.facebook")
            , gplus = qs(".popup a.gplus")
            , apiUrl = "https://ionicabizau.github.io/github-profile-languages/api.html"
            ;

        /**
         * check
         * Updates the user info
         *
         * @name check
         * @function
         * @return {undefined}
         */
        function check() {
            var queryStringUser = Url.queryString("user");
            var user = decodeURIComponent(queryStringUser);
            if (!user) {
                username.textContent = "GitHub Profile";
                return;
            }
            clearChildren(username);
            var a = document.createElement("a");
            a.setAttribute("target", "blank");
            a.href = "https://github.com/" + (user[0] === "@" ? user.slice(1) : user);
            a.textContent = user[0] === "@" ? user : "@" + user;

            username.appendChild(a);
            username.appendChild(document.createTextNode("'s"));


            if (localStorage.getItem('exc')) {
                const EXCLUDEDLANGUAGES = localStorage.getItem('exc');
                iframe.src = "api.html?user=" + user + "&exclude=" + EXCLUDEDLANGUAGES;
                embed.value = "<iframe width=\"600\" height=\"600\" src=\"" + apiUrl + "?user=" + user + "&exclude=" + EXCLUDEDLANGUAGES + "\" frameborder=\"0\"></iframe>";
            } else {
                iframe.src = "api.html?" + user
                input.value = user;
                embed.value = "<iframe width=\"600\" height=\"600\" src=\"" + apiUrl + "?" + user + "\" frameborder=\"0\"></iframe>";
            }


            // Update social
            var escaped = encodeURI(location.href);

            facebook.href = "https://www.facebook.com/sharer/sharer.php?u=" + escaped;
            twitter.href = "http://twitter.com/intent/tweet?text=A pie graph with my programming languages.&url=" + escaped;
            gplus.href = "https://plus.google.com/share?url=" + escaped;
        }

        // Writing the username
        var timer = null;
        input.addEventListener("input", function () {
            Url.updateSearchParam("user", this.value);
            clearTimeout(timer);
            timer = setTimeout(function () {
                check();
            }, 1000);
        });

        check();

        /**
         * downloadImage
         * Exports the rendered chart as a PNG image, so it can be added
         * to places where iframes are not supported (e.g. Markdown files).
         *
         * @name downloadImage
         * @function
         * @return {undefined}
         */
        function downloadImage() {
            var frameDoc = iframe.contentDocument
              , svg = frameDoc && frameDoc.querySelector("#pieChart svg")
              ;

            if (!svg) {
                return alert("Please wait until the chart is loaded.");
            }

            var width = +svg.getAttribute("width")
              , height = +svg.getAttribute("height")
              , clone = svg.cloneNode(true)
              , bg = document.createElementNS("http://www.w3.org/2000/svg", "rect")
              ;

            // White background and an explicit font, since the page styles
            // are not applied when the SVG is rendered as an image
            bg.setAttribute("width", "100%");
            bg.setAttribute("height", "100%");
            bg.setAttribute("fill", "#fff");
            clone.insertBefore(bg, clone.firstChild);
            clone.setAttribute("font-family", "Oswald, Helvetica, Arial, sans-serif");

            var svgUrl = URL.createObjectURL(new Blob([
                new XMLSerializer().serializeToString(clone)
            ], { type: "image/svg+xml;charset=utf-8" }));

            var img = new Image();
            img.onload = function () {
                var scale = 2
                  , canvas = document.createElement("canvas")
                  ;
                canvas.width = width * scale;
                canvas.height = height * scale;
                var ctx = canvas.getContext("2d");
                ctx.scale(scale, scale);
                ctx.drawImage(img, 0, 0, width, height);
                URL.revokeObjectURL(svgUrl);

                var user = (input.value || Url.queryString("user") || "github").replace(/^@/, "").replace(/[^\w.-]/g, "_");
                var a = document.createElement("a");
                a.download = user + "-languages.png";
                a.href = canvas.toDataURL("image/png");
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            };
            img.src = svgUrl;
        }

        qs(".download-image").addEventListener("click", downloadImage);

        // Popups
        document.addEventListener("click", function popupStartListener(event) {
            var target = event.target;
            if (target.dataset.popup !== undefined) {
                qs(target.dataset.popup).classList.toggle("open");
            }
        });

        document.addEventListener("click", function popupCloseListener(event) {
            var target = event.target;
            var parentPopup;
            if (target.classList.contains("close") && (parentPopup = target.closest(".popup")) !== null) {
                parentPopup.classList.toggle("open");
            }
        });

        window.addEventListener("keydown", function setPopupCloseAllListener(e) {
            if (e.which === 27) {
                qsa(".popup.open").forEach(function (el) { el.classList.remove(".open"); });
            }
        });
    });
})(document);
