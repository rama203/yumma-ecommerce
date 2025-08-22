import AdminJS from 'adminjs'
import AdminJSExpress from '@adminjs/express'
import * as AdminJSMongoose from '@adminjs/mongoose'
import dotenv from 'dotenv'

import Product from './models/product.model.js'
import User from './models/user.model.js'
import Order from './models/order.model.js'
import Category from './models/category.model.js'

dotenv.config()

AdminJS.registerAdapter(AdminJSMongoose)

const adminJsOptions = {
  resources: [
    {
      resource: Product,
      options: {
        properties: {
          category: {
            reference: 'Category',
            isVisible: { list: true, show: true, edit: true, filter: true },
          },
        },
      },
      // PLUS DE FEATURES UPLOAD ICI
    },
    { resource: User },
    { resource: Order },
    { resource: Category },
  ],
  rootPath: '/admin',
  branding: {
    companyName: 'YummaStore Admin',
    softwareBrothers: false,
  },
}

const adminJs = new AdminJS(adminJsOptions)

const adminRouter = AdminJSExpress.buildAuthenticatedRouter(
  adminJs,
  {
    authenticate: async (email, password) => {
      const adminEmail = process.env.ADMIN_EMAIL
      const adminPassword = process.env.ADMIN_PASSWORD
      if (email === adminEmail && password === adminPassword) {
        return { email: adminEmail }
      }
      return null
    },
    cookieName: 'adminjs',
    cookiePassword: process.env.JWT_SECRET || 'admin-secret',
  },
  null,
  {
    resave: false,
    saveUninitialized: true,
  }
)

export { adminJs, adminRouter }