
let cl = console.log;

const movieModalshowbtn = document.getElementById('movieModalshowbtn')
const backDrop = document.getElementById('backDrop')
const movieModal = document.getElementById('movieModal')
const closeModalbtn = [...document.querySelectorAll('.closeModal')]
const MovieForm = document.getElementById('MovieForm')
const MovieNamecontrol = document.getElementById('MovieName')
const MovieImgcontrol = document.getElementById('MovieImg')
const MovieDescriptioncontrol = document.getElementById('MovieDescription')
const movieRatingcontrol = document.getElementById('movieRating')
const addmoviebtn = document.getElementById('addmoviebtn')
const updatemoviebtn = document.getElementById('updatemoviebtn')
const moviecontainer = document.getElementById('moviecontainer')
const spinner = document.getElementById('spinner')

const BASE_URL = `https://b-20-movie-modal-default-rtdb.firebaseio.com`
const MOVIE_URL = `https://b-20-movie-modal-default-rtdb.firebaseio.com/moviemodal.json`

function snacbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

function onmovieModalshowbtnclick(eve) {
    movieModal.classList.remove('d-none')
    backDrop.classList.remove('d-none')
}

function oncloseModalbtnclick(eve) {
    movieModal.classList.add('d-none')
    backDrop.classList.add('d-none')
    MovieForm.reset()
}

let MovieArr = []

function setrating(rating) {
    if (rating >= 4) {
        return 'badge-success'
    } else if (rating >= 3 && rating < 4) {
        return 'badge-warning'
    } else {
        return 'badge-danger'
    }
}

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}

function objToArr(obj) {
    for (const key in obj) {
        MovieArr.push({ ...obj[key], id: key })
    }
}

async function MakeApiCall(api_url, method_name, msg_body = null) {
    togglespinner(true)

    msg_body = msg_body ? JSON.stringify(msg_body) : null

    const configobj = {
        method: method_name,
        body: msg_body,
        headers: {
            auth: "Token From LS",
            "Content-Type": "application/json"
        }
    }

    try {
        let res = await fetch(api_url, configobj)
        let data = await res.json()
        if (!res.ok) {
            let err = res.error || data.statusText || 'something went wrong'
            throw new Error(err)
        }
        return data

    }
    catch (err) {
        cl(err)
    }
    finally {
        togglespinner()
    }
}

//read

function createmoviecards(arr) {
    let result = '';
    for (let i = arr.length - 1; i >= 0; i--) {
        result += `
        <div class="col-md-3 col-sm-6 mb-4 ">
            <div class="card moviecard h-100" id="${arr[i].id}">
                <div class="card-header">
                    <div class="row">
                        <div class="col-10">
                            <h4>${arr[i].MovieName}</h4>
                        </div>
                        <div class="col-2">
                            <h4>
                                <span class="badge ${setrating(arr[i].MovieRating)}">${arr[i].MovieRating}</span>
                            </h4>
                        </div>
                    </div>
                </div>
                <div class="card-body p-0">
                    <figure>
                        <img src="${arr[i].MovieImg}" alt="${arr[i].MovieName}" title="${arr[i].MovieName}" >
                        <figcaption>
                            <h5>${arr[i].MovieName}</h5>
                            <p>${arr[i].MovieDescription}</p>

                        </figcaption>
                    </figure>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button  onclick="onEdit(this)" class="btn btn-sm  net-sec-btn">Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm net-pri-btn ">Remove</button>
                </div>
            </div>
        </div>`
    }
    moviecontainer.innerHTML = result;

}

async function fetchmovie() {
    try {
        let data = await MakeApiCall(MOVIE_URL, "GET")
        objToArr(data)
        createmoviecards(MovieArr)
    }
    catch (err) {
        cl(err)
    }
}
fetchmovie()



//create

async function onmoviesubmit(eve) {
    eve.preventDefault()
    let movie_obj = {

        MovieName: MovieNamecontrol.value,
        MovieImg: MovieImgcontrol.value,
        MovieDescription: MovieDescriptioncontrol.value,
        MovieRating: +movieRatingcontrol.value

    }


    try {
        let res = await MakeApiCall(MOVIE_URL, "POST", movie_obj)
        MovieForm.reset()
        let col = document.createElement('div')
        col.className = `col-md-3 col-sm-6 mb-4`
        col.id = res.name
        col.innerHTML = `<div class="card moviecard h-100" id="${res.name}">
                <div class="card-header">
                    <div class="row">
                        <div class="col-10">
                            <h4>${movie_obj.MovieName}</h4>
                        </div>
                        <div class="col-2">
                            <h4>
                                <span class="badge ${setrating(movie_obj.MovieRating)}">${movie_obj.MovieRating}</span>
                            </h4>
                        </div>
                    </div>
                </div>
                <div class="card-body p-0">
                    <figure>
                        <img src="${movie_obj.MovieImg}" alt="${movie_obj.MovieName}" title="${movie_obj.MovieName}" >
                        <figcaption>
                            <h5>${movie_obj.MovieName}</h5>
                            <p>${movie_obj.MovieDescription}</p>

                        </figcaption>
                    </figure>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button  onclick="onEdit(this)" class="btn btn-sm  net-sec-btn">Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm net-pri-btn ">Remove</button>
                </div>
            </div>`
        moviecontainer.append(col)
        oncloseModalbtnclick()
        snacbar(`The Movie ${movie_obj.MovieName} is added successfully!!`, 'success')
    }
    catch (err) {
        cl(err)
    }
}



//edit

async function onEdit(ele) {
    let EDIT_ID = ele.closest('.moviecard').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/moviemodal/${EDIT_ID}.json`

    try {
        let res = await MakeApiCall(EDIT_URL, "GET")

        MovieNamecontrol.value = res.MovieName
        MovieImgcontrol.value = res.MovieImg
        MovieDescriptioncontrol.value = res.MovieDescription
        movieRatingcontrol.value = res.MovieRating
        onmovieModalshowbtnclick()

        updatemoviebtn.classList.remove('d-none')
        addmoviebtn.classList.add('d-none')


    }
    catch (err) {
        cl(err)
    }
}

async function onmovieupdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATED_URL = `${BASE_URL}/moviemodal/${UPDATE_ID}.json`
    let UPDATED_OBJ = {
        MovieName: MovieNamecontrol.value,
        MovieImg: MovieImgcontrol.value,
        MovieDescription: MovieDescriptioncontrol.value,
        MovieRating: +movieRatingcontrol.value

    }
    try {
        let res = await MakeApiCall(UPDATED_URL, "PATCH", UPDATED_OBJ)
        MovieForm.reset()
        let card = [...document.getElementById(UPDATE_ID).children]
        card[0].innerHTML = `
         <div class="card-header">
                    <div class="row">
                        <div class="col-10">
                            <h4>${res.MovieName}</h4>
                        </div>
                        <div class="col-2">
                            <h4>
                                <span class="badge ${setrating(res.MovieRating)}">${res.MovieRating}</span>
                            </h4>
                        </div>
                    </div>
                </div>
    `
        card[1].innerHTML = `
    <div class="card-body p-0">
                    <figure>
                        <img src="${res.MovieImg}" alt="${res.MovieName}" title="${res.MovieName}">
                        <figcaption>
                            <h5>${res.MovieName}</h5>
                            <p>${res.MovieDescription}</p>

                        </figcaption>
                    </figure>
                </div>`

        updatemoviebtn.classList.add('d-none')
        addmoviebtn.classList.remove('d-none')
        oncloseModalbtnclick()
        snacbar(`The New moviemodal with id ${UPDATE_ID} is Updated Successfully !!! `, 'success')
    }
    catch (err) {
        cl(err)
    }

}

async function onRemove(ele){
    let REMOVE_ID = ele.closest('.moviecard').id

    try {
        let getConfirm = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        })
        if (getConfirm.isConfirmed) {
            let REMOVE_URL = `${BASE_URL}/moviemodal/${REMOVE_ID}.json`
            let res = await MakeApiCall(REMOVE_URL, "DELETE")
            ele.closest('.col-md-3').remove()
            snacbar(`the moviemodal with id ${REMOVE_ID}is removed successfully !!!`, 'success')
        }

    }
    catch (err) {
        cl(err)
    }
}

MovieForm.addEventListener('submit', onmoviesubmit)
movieModalshowbtn.addEventListener('click', onmovieModalshowbtnclick)
closeModalbtn.forEach((ele => {
    ele.addEventListener('click', oncloseModalbtnclick)
}))
updatemoviebtn.addEventListener('click', onmovieupdate)




