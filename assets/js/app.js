const cl = console.log;


const stdForm = document.getElementById('stdForm')
const stdContainer = document.getElementById('stdContainer')
const fnamecontrol = document.getElementById('fname')
const lnamecontrol = document.getElementById('lname')
const emailcontrol = document.getElementById('email')
const contactcontrol = document.getElementById('contact')
const spinnercontrol = document.getElementById('spinner')
const addstdbtn = document.getElementById('addstdbtn')
const updatestdbtn = document.getElementById('updatestdbtn')


const BASE_URL = `https://crud-fetch-todos-data-default-rtdb.firebaseio.com`
const STUDENT_URL = `${BASE_URL}/student.json`


function snacbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}
let StudentArr = []
cl(StudentArr)

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}

function objToArr(obj) {
    for (const key in obj) {
        StudentArr.push({ ...obj[key], id: key })
    }
}

//generic

async function MakeApiCall(api_url, method_name, msg_body = null) {
    togglespinner(true)
    msg_body = msg_body ? JSON.stringify(msg_body) : null

    const configobj = {
        method: method_name,
        body: msg_body,
        Headers: {
            auth: "Token From LS"
        }
    }
    try {
        let res = await fetch(api_url, configobj)
        let data = await res.json()
        if (!res.ok) {
            let err = res.error || res.statusText || 'something went wrong'
            throw new Error(err)
        }
        return data
    }
    catch (err) {
        snacbar(err, 'error')
    }
    finally {
        togglespinner()
    }

}

//read

function createstudentcards(arr) {
    let result = '';
    for (let i = 0; i <= arr.length - 1; i++) {
        result += `<tr id= "${arr[i].id}">
                                    <td>${i + 1}</td>
                                    <td>${arr[i].fname} ${arr[i].lname}</td>
                                    <td>${arr[i].email}</td>
                                    <td>${arr[i].contact}</td>
                                    <td class="text-center">
                                        <i  onclick="onEdit(this)" class="fa-solid fa-pen-to-square fa-2x text-success" role="button"></i>

                                    </td>
                                    <td class="text-center">
                                        <i onclick="onRemove(this)" class="fa-solid fa-trash fa-2x text-danger" role="button"></i>

                                    </td>
                                </tr>`
    }
    stdContainer.innerHTML = result;
}

async function fetchstudent() {
    try {
        let data = await MakeApiCall(STUDENT_URL, "GET")
        objToArr(data)
        createstudentcards(StudentArr)
    }
    catch (err) {
        cl(err)
    }

}
fetchstudent()

//create

async function onstudentsubmit(eve) {
    eve.preventDefault()

    let std_obj = {
        fname: fnamecontrol.value,
        lname: lnamecontrol.value,
        email: emailcontrol.value,
        contact: contactcontrol.value
    }

    StudentArr.push(std_obj)

    try {
        let res = await MakeApiCall(STUDENT_URL, "POST", std_obj)
        stdForm.reset()
        let tr = document.createElement('tr')
        tr.id = res.name
        tr.innerHTML = `
                                    <td>${StudentArr.length}</td>
                                    <td>${std_obj.fname} ${std_obj.lname}</td>
                                    <td>${std_obj.email}</td>
                                    <td>${std_obj.contact}</td>
                                    <td class="text-center">
                                        <i  onclick="onEdit(this)" class="fa-solid fa-pen-to-square fa-2x text-success" role="button"></i>

                                    </td>
                                    <td class="text-center">
                                        <i  onclick="onRemove(this)" class="fa-solid fa-trash fa-2x text-danger" role="button"></i>

                                    </td>`

        stdContainer.append(tr)
        snacbar(`new Student is ${std_obj.fname} ${std_obj.lname} added successfully!!!`)
    }
    catch (err) {
        cl(err)
    }
}


//edit

async function onEdit(ele) {
    let EDIT_ID = ele.closest('tr').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/student/${EDIT_ID}.json`

    try {
        let res = await MakeApiCall(EDIT_URL, "GET")
        fnamecontrol.value = res.fname
        lnamecontrol.value = res.lname
        emailcontrol.value = res.email
        contactcontrol.value = res.contact

        updatestdbtn.classList.remove('d-none')
        addstdbtn.classList.add('d-none')

    }
    catch (err) {
        snacbar(err)
    }
}

async function onstudentupdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATED_URL = `${BASE_URL}/student/${UPDATE_ID}.json`
    let UPDATED_OBJ = {
        fname: fnamecontrol.value,
        lname: lnamecontrol.value,
        email: emailcontrol.value,
        contact: contactcontrol.value

    }

    try {
        let res = await MakeApiCall(UPDATED_URL, 'PATCH', UPDATED_OBJ)
        stdForm.reset()
        let tr = [...document.getElementById(UPDATE_ID).children]
        tr[1].innerText = `${UPDATED_OBJ.fname} ${UPDATED_OBJ.lname}`
        tr[2].innerText = `${UPDATED_OBJ.email}`
        tr[3].innerText = `${UPDATED_OBJ.contact}`

        updatestdbtn.classList.add('d-none')
        addstdbtn.classList.remove('d-none')

        snacbar(`The New Studnet with id ${UPDATE_ID} is Updated Successfully !!! `, 'success')

    }
    catch (err) {
        cl(err)
    }
}


async function onRemove(ele) {
    let REMOVE_ID = ele.closest('tr').id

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
            let REMOVE_URL = `${BASE_URL}/student/${REMOVE_ID}.json`
            let res = await MakeApiCall(REMOVE_URL, "DELETE")
            let getindex = StudentArr.findIndex((ele) =>ele.id === REMOVE_ID)
            cl(getindex)
            StudentArr.splice(getindex, 1)
            ele.closest('tr').remove()

            let ALLTDS = [...document.querySelectorAll('#stdContainer tr td:first-child')]
            ALLTDS.forEach((td, i) => {
                td.innerHTML = i + 1
            })
            snacbar(`The Student ${REMOVE_ID} is remove successfully!!!`)
        }
    }
    catch (err) {
        cl(err)
    }
}

stdForm.addEventListener('submit', onstudentsubmit)
updatestdbtn.addEventListener('click', onstudentupdate)