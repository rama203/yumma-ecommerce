// admin/user.resource.js
import User from '../models/user.model.js'
import { sendMail } from '../controllers/mail.controller.js'

const UserResource = {
  resource: User,
  options: {
    actions: {
      sendEmail: {
        actionType: 'record',
        icon: 'Email',
        label: 'Envoyer un email',
        component: false,
        handler: async (request, response, context) => {
          const user = context.record.params

          try {
            await sendMail({
              body: {
                to: user.email,
                subject: 'Bienvenue sur YummaStore 🎉',
                text: `Bonjour ${user.name}, merci de vous être inscrit sur YummaStore !`
              }
            }, {
              status: () => ({ json: () => {} })
            })

            return {
              record: context.record.toJSON(),
              notice: {
                message: '✅ Email envoyé avec succès',
                type: 'success'
              }
            }
          } catch (error) {
            return {
              record: context.record.toJSON(),
              notice: {
                message: '❌ Échec de l’envoi de l’email',
                type: 'error'
              }
            }
          }
        }
      }
    }
  }
}

export default UserResource