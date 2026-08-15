/* ============================================================
   BLOGSPHERE - SCRIPT.JS
   REST API FRONTEND
   ============================================================ */


/* ============================================================
   API CONFIGURATION
   ============================================================ */

const API = {
    register: "/api/register/",
    login: "/api/login/",
    logout: "/api/logout/",
    me: "/api/me/",
    posts: "/api/posts/",
    comments: "/api/comments/"
};


/* ============================================================
   HELPER - GET TOKEN
   ============================================================ */

function getToken() {

    return localStorage.getItem("token");

}


/* ============================================================
   HELPER - GET USER
   ============================================================ */

function getUser() {

    const user = localStorage.getItem("user");

    if (!user) {
        return null;
    }

    try {

        return JSON.parse(user);

    } catch (error) {

        return null;

    }

}


/* ============================================================
   HELPER - SAVE LOGIN DATA
   ============================================================ */

function saveLoginData(data) {

    if (data.token) {

        localStorage.setItem(
            "token",
            data.token
        );

    }

    if (data.user) {

        localStorage.setItem(
            "user",
            JSON.stringify(data.user)
        );

    }

}


/* ============================================================
   HELPER - CLEAR LOGIN DATA
   ============================================================ */

function clearLoginData() {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

}


/* ============================================================
   HELPER - AUTH HEADERS
   ============================================================ */

function authHeaders() {

    const token = getToken();

    const headers = {
        "Content-Type": "application/json"
    };


    if (token) {

        headers[
            "Authorization"
        ] = "Token " + token;

    }


    return headers;

}


/* ============================================================
   HELPER - API REQUEST
   ============================================================ */

async function apiRequest(
    url,
    options = {}
) {

    const token = getToken();


    const headers = {
        "Content-Type":
            "application/json",

        ...(options.headers || {})
    };


    if (
        token &&
        !headers["Authorization"]
    ) {

        headers[
            "Authorization"
        ] = "Token " + token;

    }


    const response = await fetch(
        url,
        {
            ...options,
            headers: headers
        }
    );


    let data = null;


    try {

        data = await response.json();

    } catch (error) {

        data = {};

    }


    if (!response.ok) {

        if (
            response.status === 401
        ) {

            clearLoginData();

        }


        let message =
            "Something went wrong.";


        if (data.error) {

            message =
                data.error;

        }

        else if (data.detail) {

            message =
                data.detail;

        }

        else if (
            typeof data === "object"
        ) {

            const errors = [];

            Object.keys(data).forEach(
                function (key) {

                    const value = data[key];

                    if (Array.isArray(value)) {

                        errors.push(
                            value.join(" ")
                        );

                    }

                    else if (
                        typeof value === "string"
                    ) {

                        errors.push(value);

                    }

                }
            );


            if (errors.length > 0) {

                message =
                    errors.join(" ");

            }

        }


        throw new Error(message);

    }


    return data;

}


/* ============================================================
   HELPER - ESCAPE HTML
   ============================================================ */

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value == null ? "" : value;

    return div.innerHTML;

}


/* ============================================================
   HELPER - FORMAT DATE
   ============================================================ */

function formatDate(dateString) {

    if (!dateString) {

        return "";

    }


    const date =
        new Date(dateString);


    if (isNaN(date.getTime())) {

        return dateString;

    }


    return date.toLocaleDateString(
        undefined,
        {
            year: "numeric",
            month: "short",
            day: "numeric"
        }
    );

}


/* ============================================================
   REGISTER
   ============================================================ */

async function registerUser(
    username,
    email,
    password
) {

    const data =
        await apiRequest(
            API.register,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                })
            }
        );


    saveLoginData(data);


    return data;

}


/* ============================================================
   LOGIN
   ============================================================ */

async function loginUser(
    username,
    password
) {

    const data =
        await apiRequest(
            API.login,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    username: username,
                    password: password
                })
            }
        );


    saveLoginData(data);


    return data;

}


/* ============================================================
   LOGOUT
   ============================================================ */

async function logoutUser() {

    const token =
        getToken();


    try {

        if (token) {

            await apiRequest(
                API.logout,
                {
                    method: "POST"
                }
            );

        }

    }

    catch (error) {

        console.log(
            "Logout API error:",
            error
        );

    }


    clearLoginData();


    window.location.href = "/";

}


/* ============================================================
   GET CURRENT USER
   ============================================================ */

async function getCurrentUser() {

    return await apiRequest(
        API.me,
        {
            method: "GET"
        }
    );

}


/* ============================================================
   CREATE POST
   ============================================================ */

async function createPost(
    title,
    content
) {

    const token =
        getToken();


    if (!token) {

        throw new Error(
            "Please login before creating a post."
        );

    }


    console.log(
        "Creating post..."
    );


    console.log(
        "Token exists:",
        !!token
    );


    const data =
        await apiRequest(
            API.posts,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json",

                    "Authorization":
                        "Token " + token
                },

                body: JSON.stringify({

                    title: title,

                    content: content

                })
            }
        );


    console.log(
        "CREATE POST RESPONSE:",
        data
    );


    return data;

}


/* ============================================================
   GET ALL POSTS
   ============================================================ */

async function getPosts() {

    console.log(
        "Loading posts..."
    );


    const data =
        await apiRequest(
            API.posts,
            {
                method: "GET",

                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        );


    console.log(
        "POSTS API RESPONSE:",
        data
    );


    /*
       DRF pagination support.

       If pagination is enabled:
       {
           "count": 10,
           "next": "...",
           "previous": null,
           "results": [...]
       }

       If pagination is disabled:
       [...]
    */

    if (Array.isArray(data)) {

        return data;

    }


    if (
        data &&
        Array.isArray(data.results)
    ) {

        return data.results;

    }


    return [];

}


/* ============================================================
   GET SINGLE POST
   ============================================================ */

async function getPost(postId) {

    return await apiRequest(
        API.posts + postId + "/",
        {
            method: "GET"
        }
    );

}


/* ============================================================
   UPDATE POST
   ============================================================ */

async function updatePost(
    postId,
    title,
    content
) {

    const token =
        getToken();


    if (!token) {

        throw new Error(
            "Please login first."
        );

    }


    return await apiRequest(
        API.posts + postId + "/",
        {
            method: "PUT",

            headers: {
                "Content-Type":
                    "application/json",

                "Authorization":
                    "Token " + token
            },

            body: JSON.stringify({

                title: title,

                content: content

            })
        }
    );

}


/* ============================================================
   PARTIAL UPDATE POST
   ============================================================ */

async function patchPost(
    postId,
    data
) {

    const token =
        getToken();


    if (!token) {

        throw new Error(
            "Please login first."
        );

    }


    return await apiRequest(
        API.posts + postId + "/",
        {
            method: "PATCH",

            headers: {
                "Content-Type":
                    "application/json",

                "Authorization":
                    "Token " + token
            },

            body: JSON.stringify(data)
        }
    );

}


/* ============================================================
   DELETE POST
   ============================================================ */

async function deletePost(
    postId
) {

    const token =
        getToken();


    if (!token) {

        throw new Error(
            "Please login first."
        );

    }


    const response =
        await fetch(
            API.posts + postId + "/",
            {
                method: "DELETE",

                headers: {
                    "Authorization":
                        "Token " + token
                }
            }
        );


    if (
        !response.ok &&
        response.status !== 204
    ) {

        let data = {};

        try {

            data =
                await response.json();

        }

        catch (error) {

            data = {};

        }


        throw new Error(
            data.error ||
            data.detail ||
            "Unable to delete post."
        );

    }


    return true;

}


/* ============================================================
   CREATE COMMENT
   ============================================================ */

async function createComment(
    postId,
    content
) {

    const token =
        getToken();


    if (!token) {

        throw new Error(
            "Please login to comment."
        );

    }


    return await apiRequest(
        API.comments,
        {
            method: "POST",

            headers: {
                "Content-Type":
                    "application/json",

                "Authorization":
                    "Token " + token
            },

            body: JSON.stringify({

                post: postId,

                content: content

            })
        }
    );

}


/* ============================================================
   GET COMMENTS
   ============================================================ */

async function getComments() {

    const data =
        await apiRequest(
            API.comments,
            {
                method: "GET"
            }
        );


    if (Array.isArray(data)) {

        return data;

    }


    if (
        data &&
        Array.isArray(data.results)
    ) {

        return data.results;

    }


    return [];

}


/* ============================================================
   DELETE COMMENT
   ============================================================ */

async function deleteComment(
    commentId
) {

    const token =
        getToken();


    if (!token) {

        throw new Error(
            "Please login first."
        );

    }


    const response =
        await fetch(
            API.comments +
            commentId +
            "/",
            {
                method: "DELETE",

                headers: {
                    "Authorization":
                        "Token " + token
                }
            }
        );


    if (
        !response.ok &&
        response.status !== 204
    ) {

        let data = {};

        try {

            data =
                await response.json();

        }

        catch (error) {

            data = {};

        }


        throw new Error(
            data.error ||
            data.detail ||
            "Unable to delete comment."
        );

    }


    return true;

}


/* ============================================================
   DISPLAY POSTS ON HOME PAGE
   ============================================================ */

async function loadPosts() {

    const container =
        document.getElementById(
            "postsContainer"
        );


    if (!container) {

        console.log(
            "postsContainer not found."
        );

        return;

    }


    container.innerHTML = `

        <div class="text-center py-5">

            <div
                class="spinner-border text-primary"
                role="status">
            </div>

            <p class="text-muted mt-3">
                Loading posts...
            </p>

        </div>

    `;


    try {

        const posts =
            await getPosts();


        console.log(
            "POSTS TO DISPLAY:",
            posts
        );


        if (!posts.length) {

            container.innerHTML = `

                <div
                    class="text-center py-5"
                    data-aos="fade-up">

                    <i
                        class="bi bi-journal-x"
                        style="
                            font-size: 4rem;
                            color: #adb5bd;
                        ">
                    </i>

                    <h4 class="mt-3">
                        No posts yet
                    </h4>

                    <p class="text-muted">
                        Be the first person to
                        publish a post!
                    </p>

                    ${
                        getToken()
                        ?
                        `
                        <a
                            href="/create-post/"
                            class="btn btn-primary">

                            <i class="bi bi-plus-circle"></i>

                            Create First Post

                        </a>
                        `
                        :
                        `
                        <a
                            href="/login/"
                            class="btn btn-primary">

                            Login to Create a Post

                        </a>
                        `
                    }

                </div>

            `;

            return;

        }


        container.innerHTML = "";


        posts.forEach(
            function (post) {

                container.appendChild(
                    createPostCard(post)
                );

            }
        );


        if (
            typeof AOS !== "undefined"
        ) {

            AOS.refresh();

        }

    }

    catch (error) {

        console.error(
            "LOAD POSTS ERROR:",
            error
        );


        container.innerHTML = `

            <div
                class="alert alert-danger">

                <i
                    class="bi bi-exclamation-triangle">
                </i>

                ${escapeHTML(
                    error.message
                )}

            </div>

        `;

    }

}


/* ============================================================
   CREATE POST CARD
   ============================================================ */

function createPostCard(post) {

    const currentUser =
        getUser();


    const card =
        document.createElement("div");


    card.className =
        "col-md-6 col-lg-4 mb-4";


    card.setAttribute(
        "data-aos",
        "fade-up"
    );


    const author =
        post.author_username ||
        "Unknown";


    const date =
        formatDate(
            post.created_at
        );


    const isOwner =
        currentUser &&
        (
            Number(currentUser.id) ===
            Number(post.author)
        );


    let commentsHTML =
        "";


    if (
        post.comments &&
        Array.isArray(post.comments)
    ) {

        commentsHTML =
            post.comments.map(
                function (comment) {

                    return `

                        <div
                            class="border-top pt-2 mt-2">

                            <div
                                class="d-flex
                                       justify-content-between">

                                <strong>
                                    ${escapeHTML(
                                        comment.author_username ||
                                        "User"
                                    )}
                                </strong>

                                ${
                                    currentUser &&
                                    Number(currentUser.id) ===
                                    Number(comment.author)
                                    ?
                                    `
                                    <button
                                        class="btn
                                               btn-sm
                                               btn-link
                                               text-danger"
                                        onclick="
                                            handleDeleteComment(
                                                ${comment.id}
                                            )
                                        ">

                                        <i
                                            class="bi bi-trash">
                                        </i>

                                    </button>
                                    `
                                    :
                                    ""
                                }

                            </div>

                            <p class="mb-0 text-muted">
                                ${escapeHTML(
                                    comment.content
                                )}
                            </p>

                        </div>

                    `;

                }
            ).join("");

    }


    card.innerHTML = `

        <div
            class="card h-100
                   border-0
                   shadow-sm
                   rounded-4">

            <div
                class="card-body p-4">

                <div
                    class="d-flex
                           justify-content-between
                           align-items-start
                           mb-3">

                    <span
                        class="badge
                               bg-primary">

                        <i
                            class="bi bi-journal-text">
                        </i>

                        Blog

                    </span>


                    ${
                        isOwner
                        ?
                        `
                        <div>

                            <button
                                class="btn
                                       btn-sm
                                       btn-outline-primary"
                                onclick="
                                    handleEditPost(
                                        ${post.id},
                                        '${escapeAttribute(post.title)}',
                                        '${escapeAttribute(post.content)}'
                                    )
                                ">

                                <i
                                    class="bi bi-pencil">
                                </i>

                            </button>


                            <button
                                class="btn
                                       btn-sm
                                       btn-outline-danger"
                                onclick="
                                    handleDeletePost(
                                        ${post.id}
                                    )
                                ">

                                <i
                                    class="bi bi-trash">
                                </i>

                            </button>

                        </div>
                        `
                        :
                        ""
                    }

                </div>


                <h4 class="card-title fw-bold">

                    ${escapeHTML(
                        post.title
                    )}

                </h4>


                <div
                    class="d-flex
                           align-items-center
                           gap-2
                           text-muted
                           small
                           mb-3">

                    <i
                        class="bi bi-person-circle">
                    </i>

                    <span>
                        ${escapeHTML(
                            author
                        )}
                    </span>

                    <span>
                        •
                    </span>

                    <span>
                        ${escapeHTML(
                            date
                        )}
                    </span>

                </div>


                <p class="card-text text-muted">

                    ${escapeHTML(
                        post.content
                    )}

                </p>


                <!-- COMMENTS -->

                <div class="mt-4">

                    <h6 class="fw-bold">

                        <i
                            class="bi bi-chat-dots">
                        </i>

                        Comments

                    </h6>


                    <div>

                        ${
                            commentsHTML ||
                            `
                            <p
                                class="text-muted
                                       small">

                                No comments yet.

                            </p>
                            `
                        }

                    </div>


                    ${
                        getToken()
                        ?
                        `
                        <div
                            class="input-group mt-3">

                            <input
                                type="text"
                                class="form-control"
                                id="
                                    comment-${post.id}
                                "
                                placeholder="
                                    Write a comment...
                                ">

                            <button
                                class="btn btn-primary"
                                onclick="
                                    handleCreateComment(
                                        ${post.id}
                                    )
                                ">

                                <i
                                    class="bi bi-send">
                                </i>

                            </button>

                        </div>
                        `
                        :
                        ""
                    }

                </div>

            </div>

        </div>

    `;


    return card;

}


/* ============================================================
   ESCAPE ATTRIBUTE
   ============================================================ */

function escapeAttribute(value) {

    if (value == null) {

        return "";

    }


    return String(value)
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r");

}


/* ============================================================
   HANDLE CREATE POST FORM
   ============================================================ */

async function handleCreatePostForm(
    event
) {

    event.preventDefault();


    const titleInput =
        document.getElementById(
            "postTitle"
        );


    const contentInput =
        document.getElementById(
            "postContent"
        );


    const errorBox =
        document.getElementById(
            "postError"
        );


    const successBox =
        document.getElementById(
            "postSuccess"
        );


    const button =
        document.getElementById(
            "submitPostButton"
        );


    const title =
        titleInput.value.trim();


    const content =
        contentInput.value.trim();


    if (errorBox) {

        errorBox.classList.add(
            "d-none"
        );

    }


    if (successBox) {

        successBox.classList.add(
            "d-none"
        );

    }


    if (!title || !content) {

        showError(
            errorBox,
            "Title and content are required."
        );

        return;

    }


    if (!getToken()) {

        showError(
            errorBox,
            "Please login before creating a post."
        );

        return;

    }


    if (button) {

        button.disabled = true;

        button.innerHTML = `

            <span
                class="spinner-border
                       spinner-border-sm">
            </span>

            Publishing...

        `;

    }


    try {

        const post =
            await createPost(
                title,
                content
            );


        console.log(
            "POST CREATED:",
            post
        );


        if (successBox) {

            successBox.innerHTML = `

                <i
                    class="bi bi-check-circle-fill">
                </i>

                Post published successfully!

            `;

            successBox.classList.remove(
                "d-none"
            );

        }


        titleInput.value = "";

        contentInput.value = "";


        setTimeout(
            function () {

                window.location.href =
                    "/";

            },
            1000
        );

    }

    catch (error) {

        console.error(
            "CREATE POST ERROR:",
            error
        );


        showError(
            errorBox,
            error.message
        );


        if (button) {

            button.disabled = false;

            button.innerHTML = `

                <i class="bi bi-send"></i>

                Publish Post

            `;

        }

    }

}


/* ============================================================
   HANDLE DELETE POST
   ============================================================ */

async function handleDeletePost(
    postId
) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this post?"
        );


    if (!confirmed) {

        return;

    }


    try {

        await deletePost(
            postId
        );


        alert(
            "Post deleted successfully."
        );


        await loadPosts();

    }

    catch (error) {

        console.error(
            "DELETE POST ERROR:",
            error
        );


        alert(
            error.message
        );

    }

}


/* ============================================================
   HANDLE EDIT POST
   ============================================================ */

async function handleEditPost(
    postId,
    oldTitle,
    oldContent
) {

    const title =
        prompt(
            "Edit post title:",
            oldTitle
        );


    if (title === null) {

        return;

    }


    const content =
        prompt(
            "Edit post content:",
            oldContent
        );


    if (content === null) {

        return;

    }


    if (
        !title.trim() ||
        !content.trim()
    ) {

        alert(
            "Title and content cannot be empty."
        );

        return;

    }


    try {

        await updatePost(
            postId,
            title.trim(),
            content.trim()
        );


        alert(
            "Post updated successfully."
        );


        await loadPosts();

    }

    catch (error) {

        console.error(
            "UPDATE POST ERROR:",
            error
        );


        alert(
            error.message
        );

    }

}


/* ============================================================
   HANDLE CREATE COMMENT
   ============================================================ */

async function handleCreateComment(
    postId
) {

    const input =
        document.getElementById(
            "comment-" + postId
        );


    if (!input) {

        return;

    }


    const content =
        input.value.trim();


    if (!content) {

        alert(
            "Please write a comment."
        );

        return;

    }


    try {

        await createComment(
            postId,
            content
        );


        input.value = "";


        await loadPosts();

    }

    catch (error) {

        console.error(
            "CREATE COMMENT ERROR:",
            error
        );


        alert(
            error.message
        );

    }

}


/* ============================================================
   HANDLE DELETE COMMENT
   ============================================================ */

async function handleDeleteComment(
    commentId
) {

    const confirmed =
        confirm(
            "Delete this comment?"
        );


    if (!confirmed) {

        return;

    }


    try {

        await deleteComment(
            commentId
        );


        await loadPosts();

    }

    catch (error) {

        console.error(
            "DELETE COMMENT ERROR:",
            error
        );


        alert(
            error.message
        );

    }

}


/* ============================================================
   SHOW ERROR
   ============================================================ */

function showError(
    element,
    message
) {

    if (!element) {

        alert(message);

        return;

    }


    element.textContent =
        message;


    element.classList.remove(
        "d-none"
    );

}


/* ============================================================
   REGISTER FORM
   ============================================================ */

function setupRegisterForm() {

    const form =
        document.getElementById(
            "registerForm"
        );


    if (!form) {

        return;

    }


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const username =
                document.getElementById(
                    "registerUsername"
                ).value.trim();


            const email =
                document.getElementById(
                    "registerEmail"
                ).value.trim();


            const password =
                document.getElementById(
                    "registerPassword"
                ).value;


            const confirmPassword =
                document.getElementById(
                    "registerConfirmPassword"
                ).value;


            const errorBox =
                document.getElementById(
                    "registerError"
                );


            if (errorBox) {

                errorBox.classList.add(
                    "d-none"
                );

            }


            if (
                password !==
                confirmPassword
            ) {

                showError(
                    errorBox,
                    "Passwords do not match."
                );

                return;

            }


            try {

                const data =
                    await registerUser(
                        username,
                        email,
                        password
                    );


                console.log(
                    "REGISTER RESPONSE:",
                    data
                );


                alert(
                    "Registration successful!"
                );


                window.location.href =
                    "/";

            }

            catch (error) {

                console.error(
                    "REGISTER ERROR:",
                    error
                );


                showError(
                    errorBox,
                    error.message
                );

            }

        }
    );

}


/* ============================================================
   LOGIN FORM
   ============================================================ */

function setupLoginForm() {

    const form =
        document.getElementById(
            "loginForm"
        );


    if (!form) {

        return;

    }


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const username =
                document.getElementById(
                    "loginUsername"
                ).value.trim();


            const password =
                document.getElementById(
                    "loginPassword"
                ).value;


            const errorBox =
                document.getElementById(
                    "loginError"
                );


            if (errorBox) {

                errorBox.classList.add(
                    "d-none"
                );

            }


            try {

                const data =
                    await loginUser(
                        username,
                        password
                    );


                console.log(
                    "LOGIN RESPONSE:",
                    data
                );


                alert(
                    "Login successful!"
                );


                window.location.href =
                    "/";

            }

            catch (error) {

                console.error(
                    "LOGIN ERROR:",
                    error
                );


                showError(
                    errorBox,
                    error.message
                );

            }

        }
    );

}


/* ============================================================
   LOGOUT BUTTON
   ============================================================ */

function setupLogoutButton() {

    const buttons =
        document.querySelectorAll(
            "[data-logout]"
        );


    buttons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();

                    logoutUser();

                }
            );

        }
    );

}


/* ============================================================
   NAVBAR USER
   ============================================================ */

function updateNavbar() {

    const user =
        getUser();


    const loginLinks =
        document.querySelectorAll(
            ".login-link"
        );


    const registerLinks =
        document.querySelectorAll(
            ".register-link"
        );


    const logoutLinks =
        document.querySelectorAll(
            ".logout-link"
        );


    const userElements =
        document.querySelectorAll(
            ".current-username"
        );


    if (user) {

        loginLinks.forEach(
            function (element) {

                element.classList.add(
                    "d-none"
                );

            }
        );


        registerLinks.forEach(
            function (element) {

                element.classList.add(
                    "d-none"
                );

            }
        );


        logoutLinks.forEach(
            function (element) {

                element.classList.remove(
                    "d-none"
                );

            }
        );


        userElements.forEach(
            function (element) {

                element.textContent =
                    user.username;

            }
        );

    }

    else {

        loginLinks.forEach(
            function (element) {

                element.classList.remove(
                    "d-none"
                );

            }
        );


        registerLinks.forEach(
            function (element) {

                element.classList.remove(
                    "d-none"
                );

            }
        );


        logoutLinks.forEach(
            function (element) {

                element.classList.add(
                    "d-none"
                );

            }
        );

    }

}


/* ============================================================
   CREATE POST FORM SETUP
   ============================================================ */

function setupCreatePostForm() {

    const form =
        document.getElementById(
            "createPostForm"
        );


    if (!form) {

        return;

    }


    form.addEventListener(
        "submit",
        handleCreatePostForm
    );

}


/* ============================================================
   INITIALIZE APPLICATION
   ============================================================ */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "BlogSphere script loaded."
        );


        setupRegisterForm();


        setupLoginForm();


        setupCreatePostForm();


        setupLogoutButton();


        updateNavbar();


        /*
           Load posts automatically
           when postsContainer exists.
        */

        const postsContainer =
            document.getElementById(
                "postsContainer"
            );


        if (postsContainer) {

            loadPosts();

        }


        /*
           Refresh AOS.
        */

        if (
            typeof AOS !== "undefined"
        ) {

            AOS.init({
                duration: 800,
                once: true
            });

        }

    }
);