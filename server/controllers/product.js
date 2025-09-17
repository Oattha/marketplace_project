const prisma = require("../config/prisma")
const cloudinary = require('cloudinary').v2;


// Configuration
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});


exports.create = async (req, res) => {
  try {
    const { title, description, price, quantity, categoryId, images, desiredItems, status } = req.body;
    const ownerId = req.user.id;

    // ✅ สร้าง Product
    const product = await prisma.product.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        quantity: parseInt(quantity),
        categoryId: categoryId ? parseInt(categoryId) : null,
        ownerId,
        images: {
          create: images?.map((item) => ({
            asset_id: item.asset_id,
            public_id: item.public_id,
            url: item.url,
            secure_url: item.secure_url,
          })) || [],
        },
      },
    });

    // ✅ สร้าง Listing โดยเอาข้อมูลจากฟอร์ม
    const listing = await prisma.listing.create({
      data: {
        id: product.id, // ให้ id คู่กัน
        title: product.title,
        description: product.description,
        productId: product.id,
        ownerId,
        desiredItems: desiredItems || "",
        status: status || "open",
      },
    });

    res.status(201).json({ ...product, listing });
  } catch (err) {
    console.error("❌ Create Product Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



exports.list = async (req, res) => {
  try {
    const { count } = req.params;
    const products = await prisma.product.findMany({
      take: parseInt(count),
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        images: true,
        owner: {        // ✅ เพิ่มตรงนี้
          select: { id: true, name: true, email: true, phone: true ,picture: true}
        }
      }
    });
    res.send(products);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listby = async (req, res) => {
  try {
    let { sort, order, limit } = req.body;

    sort = sort || 'createdAt';      // default column
    order = order || 'desc';         // default order
    limit = parseInt(limit) || 10;   // default limit

    console.log({ sort, order, limit }); // ✅ เช็คค่าที่ได้

    const products = await prisma.product.findMany({
      take: limit,
      orderBy: { [sort]: order },
      include: {
        category: true,
        images: true,
        owner: {
          select: { id: true, name: true, email: true, phone: true, picture: true }
        }
      }
    });

    res.send(products);
  } catch (err) {
    console.error("❌ listby error:", err); // ✅ ดู error จริงใน console server
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



exports.read = async (req, res) => {
    try {
        // code
        const { id } = req.params
        const products = await prisma.product.findFirst({
            where: {
                id: Number(id)
            },
            include: {
                category: true,
                images: true
            }
        })
        res.send(products)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}
exports.update = async (req, res) => {
    try {
        // code
        const { title, description, price, quantity, categoryId, images } = req.body
        // console.log(title, description, price, quantity, images)

        await prisma.image.deleteMany({
            where: {
                productId: Number(req.params.id)
            }
        })

        const product = await prisma.product.update({
            where: {
                id: Number(req.params.id)
            },
            data: {
                title: title,
                description: description,
                price: parseFloat(price),
                quantity: parseInt(quantity),
                categoryId: parseInt(categoryId),
                images: {
                    create: images.map((item) => ({
                        asset_id: item.asset_id,
                        public_id: item.public_id,
                        url: item.url,
                        secure_url: item.secure_url
                    }))
                }
            }
        })
        res.send(product)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}
exports.remove = async (req, res) => {
    try {
        // code
        const { id } = req.params
        // หนังชีวิต 
        // Step 1 ค้นหาสินค้า include images
        const product = await prisma.product.findFirst({
            where: { id: Number(id) },
            include: { images: true }
        })
        if (!product) {
            return res.status(400).json({ message: 'Product not found!!' })
        }
        // console.log(product)
        // Step 2 Promise ลบรูปภาพใน cloud ลบแบบ รอฉันด้วย
        const deletedImage = product.images
        .map((image)=>
        new Promise((resolve,reject)=>{
            // ลบจาก cloud
            cloudinary.uploader.destroy(image.public_id,(error,result)=>{
                if(error) reject(error)
                else resolve(result)
            })
        })
        )
        await Promise.all(deletedImage)
        // Step 3 ลบสินค้า
        await prisma.product.delete({
            where: {
                id: Number(id)
            }
        })

        res.send('Deleted Success')
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}


const handleQuery = async (req, res, query) => {
    try {
        //code
        const products = await prisma.product.findMany({
            where: {
                title: {
                    contains: query,
                }
            },
            include: {
                category: true,
                images: true
            }

        })
        res.send(products)
    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Search Error" })
    }
}
const handlePrice = async (req, res, priceRange) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                price: {
                    gte: priceRange[0],
                    lte: priceRange[1]
                }
            },
            include: {
                category: true,
                images: true
            }
        })
        res.send(products)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error ' })
    }
}
const handleCategory = async (req, res, categoryId) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                categoryId: {
                    in: categoryId.map((id) => Number(id))
                }
            },
            include: {
                category: true,
                images: true
            }
        })
        res.send(products)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error ' })
    }
}

exports.searchFilters = async (req, res) => {
    try {
        // code
        const { query, category, price } = req.body

        if (query) {
            console.log('query-->', query)
            await handleQuery(req, res, query)
        }
        if (category) {
            console.log('category-->', category)
            await handleCategory(req, res, category)
        }
        if (price) {
            console.log('price-->', price)
            await handlePrice(req, res, price)
        }

        // res.send('Hello searchFilters Product')
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}






exports.createImages = async (req, res) => {
    try {
        //code
        // console.log(req.body)
        const result = await cloudinary.uploader.upload(req.body.image, {
            public_id: `Roitai-${Date.now()}`,
            resource_type: 'auto',
            folder: 'Ecom2024'
        })
        res.send(result)
    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Server Error" })
    }
}
exports.removeImage = async (req, res) => {
    try {
        //code
        const { public_id } = req.body
        // console.log(public_id)
        cloudinary.uploader.destroy(public_id, (result) => {
            res.send('Remove Image Success!!!')
        })

    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Server Error" })
    }
}


// ดึงข้อมูลสินค้าตาม ID
exports.getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await prisma.product.findUnique({
            where: { id: parseInt(id) },
            include: { images: true }, // ดึงรูปภาพสินค้าทั้งหมด
        });

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(product);
    } catch (error) {
        console.error("Error fetching product:", error);
        res.status(500).json({ message: "Internal server error", error });
    }
};




// สร้าง Listing ใหม่
exports.createListing = async (req, res) => {
  try {
    const ownerId = req.user.id; // ผู้สร้าง Listing
    const { title, description, productId, desiredItems } = req.body;

    if (!title || !description || !productId) {
      return res.status(400).json({ message: "ต้องระบุ title, description และ productId" });
    }

    const listing = await prisma.listing.create({
      data: {
        title,
        description,
        productId,
        ownerId,
        desiredItems: desiredItems || null,
        status: "open"
      },
      include: {
        product: true,
        owner: true
      }
    });

    res.json({ message: "สร้าง Listing สำเร็จ", data: listing });
  } catch (err) {
    console.error("❌ Create listing error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};


// controllers/product.js
// controllers/product.js
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({ message: "ID ของ Product ไม่ถูกต้อง" });
    }

    const productId = Number(id);

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { 
        images: true,
        category: true,
        owner: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            picture: true,
          }
        }
      }
    });

    if (!product) {
      return res.status(404).json({ message: "ไม่พบ Product" });
    }

    res.json(product);
  } catch (err) {
    console.error("❌ Get product error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};

// ดึงเฉพาะสินค้าที่เจ้าของเป็นผู้ใช้ที่ล็อกอิน

// controllers/product.js
exports.listByOwner = async (req, res) => {
  try {
    const ownerId = req.user.id; // ดึง id ของผู้ใช้จาก token

    const products = await prisma.product.findMany({
      where: { ownerId }, // เฉพาะสินค้าที่ผู้ใช้นี้โพส
      include: {
        category: true,
        images: true,
        owner: {
          select: { id: true, name: true, email: true, phone: true, picture: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(products); // ส่งกลับเป็น array ของสินค้า
  } catch (err) {
    console.error("❌ listByOwner error:", err);
    res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error: err.message });
  }
};


// GET /product/:id/full
exports.getProductFull = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id: parseInt(id) },
      include: {
        images: true,
        owner: true,
        listings: {
          include: {
            trades: true, // ดึง trade ของ listing
          }
        }
      }
    });

    if (!product) {
      return res.status(404).json({ message: "ไม่พบสินค้า" });
    }

    // แปลงข้อมูลให้ออกมาพร้อม listingId, tradeId, productId
    const listings = product.listings.map(listing => ({
      listingId: listing.id,
      title: listing.title,
      description: listing.description,
      status: listing.status,
      desiredItems: listing.desiredItems,
      trades: listing.trades.map(trade => ({
        tradeId: trade.id,
        requesterId: trade.requesterId,
        responderId: trade.responderId,
        status: trade.status,
        appointment: trade.appointment,
        location: trade.location
      }))
    }));

    res.json({
      productId: product.id,
      title: product.title,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      owner: product.owner,
      images: product.images,
      listings: listings.length > 0 ? listings : null
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// controllers/product.js
exports.updateProductByOwner = async (req, res) => {
  try {
    const productId = req.params.id;
    const userId = req.user.id; // มาจาก token
    const data = req.body;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) return res.status(404).json({ error: "Product not found" });

    // ✅ ตรวจสอบว่าเจ้าของสินค้าตรงกับ user ที่ login
    if (product.ownerId !== userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data,
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Update failed" });
  }
};

