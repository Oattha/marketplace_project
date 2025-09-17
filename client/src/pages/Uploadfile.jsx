// rafce
import React, { useState } from 'react'
import { toast } from 'react-toastify'
import Resize from 'react-image-file-resizer'
import axios from 'axios'
import useEcomStore from '../store/ecom-store'
import { Loader } from 'lucide-react'

const Uploadfile = ({ form, setForm }) => {
    const token = useEcomStore((state) => state.token)
    const [isLoading, setIsLoading] = useState(false)

    const handleOnChange = (e) => {
        const files = e.target.files
        if (!files) return
        setIsLoading(true)

        let allFiles = [...form.images]

        for (let i = 0; i < files.length; i++) {
            const file = files[i]
            if (!file.type.startsWith('image/')) {
                toast.error(`File ${file.name} "ไม่ใช่รูป"`)
                continue
            }

            Resize.imageFileResizer(
                file,
                720,
                720,
                "JPEG",
                100,
                0,
                async (base64) => {
                    try {
                        const res = await axios.post(
                            "http://localhost:5001/api/images",
                            { image: base64 }, // ต้องส่งแบบ JSON
                            {
                                headers: {
                                    "Content-Type": "application/json",
                                    Authorization: `Bearer ${token}`
                                }
                            }
                        )
                        allFiles.push(res.data)
                        setForm({ ...form, images: allFiles })
                        toast.success('Upload image Success!!!')
                    } catch (err) {
                        console.log(err)
                        toast.error('Upload image Failed')
                    } finally {
                        setIsLoading(false)
                    }
                },
                "base64"
            )
        }
    }

    const handleDelete = async (public_id) => {
        try {
            await axios.post(
                "http://localhost:5001/api/remove-image",
                { public_id },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            )
            const filterImages = form.images.filter(item => item.public_id !== public_id)
            setForm({ ...form, images: filterImages })
            toast.error('Remove image success!!!')
        } catch (err) {
            console.log(err)
            toast.error('Remove image failed')
        }
    }

    return (
        <div className='my-4'>
            <div className='flex mx-4 gap-4 my-4'>
                {isLoading && <Loader className='w-16 h-16 animate-spin' />}
                {form.images.map((item, index) =>
                    <div className='relative' key={index}>
                        <img className='w-24 h-24 hover:scale-105' src={item.url} alt="uploaded" />
                        <span
                            onClick={() => handleDelete(item.public_id)}
                            className='absolute top-0 right-0 bg-red-500 p-1 rounded-md cursor-pointer'>X</span>
                    </div>
                )}
            </div>
            <div>
                <input type='file' name='images' multiple onChange={handleOnChange} />
            </div>
        </div>
    )
}

export default Uploadfile
