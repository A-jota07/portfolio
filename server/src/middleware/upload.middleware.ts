import multer from 'multer'
import path from 'path'
import fs from 'fs'
import type { Request, Response, NextFunction } from 'express'

const uploadDir = path.resolve(process.cwd(), 'uploads')

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir)
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    // Define a extensão estritamente a partir do MIME type verificado para prevenir upload de extensões arbitrárias
    const ext = MIME_TO_EXT[file.mimetype.toLowerCase()] || '.jpg'
    cb(null, `img-${uniqueSuffix}${ext}`)
  },
})

const fileFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
  const mime = file.mimetype.toLowerCase()
  if (Object.prototype.hasOwnProperty.call(MIME_TO_EXT, mime)) {
    cb(null, true)
  } else {
    cb(
      new Error(
        'Tipo de arquivo não suportado. Envie apenas imagens raster seguras (.jpg, .png, .webp, .gif, .avif).',
      ),
    )
  }
}

const uploader = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1,
  },
}).single('file')

function validateImageMagicBytes(filePath: string, ext: string): boolean {
  try {
    const fd = fs.openSync(filePath, 'r')
    const buffer = Buffer.alloc(16)
    fs.readSync(fd, buffer, 0, 16, 0)
    fs.closeSync(fd)

    if (ext === '.jpg' || ext === '.jpeg') {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    }

    if (ext === '.png') {
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      )
    }

    if (ext === '.gif') {
      const header = buffer.subarray(0, 6).toString('ascii')
      return header === 'GIF87a' || header === 'GIF89a'
    }

    if (ext === '.webp') {
      const riff = buffer.subarray(0, 4).toString('ascii')
      const webp = buffer.subarray(8, 12).toString('ascii')
      return riff === 'RIFF' && webp === 'WEBP'
    }

    if (ext === '.avif') {
      return buffer.subarray(4, 8).toString('ascii') === 'ftyp'
    }

    return false
  } catch {
    return false
  }
}

export function handleSingleImageUpload(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  uploader(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res
          .status(400)
          .json({ error: 'O arquivo excede o tamanho máximo permitido de 5MB.' })
        return
      }
      res.status(400).json({ error: `Erro no upload: ${err.message}` })
      return
    }

    if (err instanceof Error) {
      res.status(400).json({ error: err.message })
      return
    }

    if (err) {
      res.status(400).json({ error: 'Erro desconhecido ao processar o arquivo.' })
      return
    }

    if (req.file?.path) {
      const ext = path.extname(req.file.path).toLowerCase()
      if (!validateImageMagicBytes(req.file.path, ext)) {
        try {
          fs.unlinkSync(req.file.path)
        } catch {
          // Ignora erro de limpeza
        }
        res.status(400).json({
          error:
            'Arquivo inválido ou corrompido. A assinatura binária não corresponde a uma imagem permitida.',
        })
        return
      }
    }

    next()
  })
}

const resumeStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir)
  },
  filename: (_req, _file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    cb(null, `cv-${uniqueSuffix}.pdf`)
  },
})

const resumeFileFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
  const mime = file.mimetype.toLowerCase()
  const ext = path.extname(file.originalname).toLowerCase()
  if (mime === 'application/pdf' || ext === '.pdf') {
    cb(null, true)
  } else {
    cb(new Error('Tipo de arquivo não suportado. Envie apenas currículo em formato .pdf.'))
  }
}

const resumeUploader = multer({
  storage: resumeStorage,
  fileFilter: resumeFileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 1,
  },
}).single('file')

function validatePdfMagicBytes(filePath: string): boolean {
  try {
    const fd = fs.openSync(filePath, 'r')
    const buffer = Buffer.alloc(5)
    fs.readSync(fd, buffer, 0, 5, 0)
    fs.closeSync(fd)

    // PDF: %PDF-
    return (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46 &&
      buffer[4] === 0x2d
    )
  } catch {
    return false
  }
}

export function handleSingleResumeUpload(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  resumeUploader(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res
          .status(400)
          .json({ error: 'O currículo excede o tamanho máximo permitido de 10MB.' })
        return
      }
      res.status(400).json({ error: `Erro no upload: ${err.message}` })
      return
    }

    if (err instanceof Error) {
      res.status(400).json({ error: err.message })
      return
    }

    if (err) {
      res.status(400).json({ error: 'Erro desconhecido ao processar o currículo PDF.' })
      return
    }

    if (req.file?.path) {
      if (!validatePdfMagicBytes(req.file.path)) {
        try {
          fs.unlinkSync(req.file.path)
        } catch {
          // Ignora erro de limpeza
        }
        res.status(400).json({
          error:
            'Arquivo inválido ou corrompido. O conteúdo binário não corresponde a um documento PDF legítimo.',
        })
        return
      }
    }

    next()
  })
}

